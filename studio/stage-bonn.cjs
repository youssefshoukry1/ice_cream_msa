// Local review: node studio/stage-bonn.cjs
// Draft import from studio: sanity exec stage-bonn.cjs --with-user-token (BONN_STAGE=1)
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createClient} = require('@sanity/client')
const root = path.resolve(__dirname, '..')
const out = path.join(root, 'output/bonn-stage')
const imageDir = path.join(root, 'output/new-menu-images')
const {projectId, dataset} = require('./project.json')
assert.equal(projectId, 'aes6x3b4')
assert.equal(dataset, 'production')
const prefix = 'bonn-v1-'
const apiVersion = '2025-02-19'
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const slug = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const groups = new Map(), products = new Map(), images = new Map()
const inventory = new Map()
let page
for (const line of read('NEW-MENU-STEP-1.md').split(/\r?\n/)) {
  if (line.startsWith('## Page ')) page = Number(line.match(/\d+/)[0])
  const row = line.match(/^\| (\d+) \| (.*?) \| (.*?) \| (.*?) \|/)
  if (row) inventory.set(page+'.'+row[1], {name:row[2], price:row[3], note:row[4]})
}
const listings = JSON.parse(read('output/new-menu-images/manifest.json'))
const drinkParents = {1:'10.2',2:'10.2',3:'10.2',4:'10.2',9:'10.3',10:'10.3',11:'10.1',12:'10.1'}
const hotRows = [1,6,4,5,8,10,11,12,13,14]
function owner(p,i) {
  if (p===9) return '9.1'
  if (p===20 && i<=27) return '20.1'
  if (p===23 && i===6) return '23.4'
  if (p===24 && drinkParents[i]) return drinkParents[i]
  if (p===24 && i>=13 && i<=22) return '11.'+hotRows[i-13]
  if (p===24 && i>=24 && i<=36 && i%2===0) return '24.'+(i-1)
  return p+'.'+i
}
const names = {'9.1':'Eiskugel','20.1':'Eisportion','10.1':'Eisschokolade','10.2':'Milchshake','10.3':'Eiskaffee'}
function compile() {
  for (const item of listings) {
    const {source,collection,role} = item
    const row = inventory.get(source)
    assert.equal(item.name,row.name)
    const [p,i] = source.split('.').map(Number)
    const id = owner(p,i)
    if (!groups.has(collection)) groups.set(collection,{_type:'menuCollection',_id:'drafts.'+prefix+'collection-'+slug(collection),name:collection,slug:{_type:'slug',current:slug(collection)},position:groups.size+1})
    const collectionId = groups.get(collection)._id.slice(7)
    if (!products.has(id)) {
      assert.equal(id,source)
      const name = names[id] || item.name.replace(/\s+[¹²³⁴⁵⁶⁷˒]+$/u,'')
      const key = id.replace('.','-')
      const doc = {_type:'menuProduct',_id:'drafts.'+prefix+'item-'+key,name,slug:{_type:'slug',current:slug(name)+'-'+key},source:'S. '+source,primaryCollection:{_type:'reference',_ref:collectionId,_weak:true,_strengthenOnPublish:{type:'menuCollection'}},position:products.size+1,available:false,variants:[],menuEntries:[]}
      if (role.includes('sold out')) doc.availabilityNote='Ausverkauft'
      if (row.note!=='—' && role.startsWith('Product')) {
        const description=row.note.replace(/\b(?:Final sauce wording unclear\.|Text only\.|Bestseller\.|Ausverkauft\.)/g,'').trim()
        if (description && description!=='Bestseller') doc.description=description
      }
      if (p<=8) doc.options=[{_type:'object',_key:'extra-scoop',label:'Extra Kugel',priceCents:180}]
      products.set(id,doc)
    }
    const doc=products.get(id)
    assert.equal(doc.primaryCollection._ref,collectionId)
    const entry={_type:'object',_key:'r'+source.replace('.','-'),source,name:item.name,role,printedPrice:row.price,sourceNote:row.note}
    doc.menuEntries.push(entry)
    if (item.files && !images.has(doc._id)) images.set(doc._id,item.files['528']||item.files['264'])
    const duplicate=p===24 && (i===1 || i===10 || i===12 || (i>=13 && i<=22))
    const optionOnly=(p===20 && i>=4 && i<=27)||(p===23 && i===6)
    if (!duplicate && !optionOnly && /^\d+,\d{2}$/.test(row.price)) {
      let label='Portion'
      if (p===9 || p===10 || (p===20 && i<=3) || (p===24 && i===2)) label=item.name
      if (p===24 && i>=23) label=row.note
      doc.variants.push({_type:'object',_key:entry._key,label,priceCents:Number(row.price.replace(',',''))})
    }
  }
  assert.equal(inventory.size,173)
  assert.equal(new Set(listings.map(r=>r.source)).size,173)
  assert.equal(groups.size,11)
  for(const file of images.values()) assert.ok(fs.statSync(path.join(imageDir,file)).size)
  return [...groups.values(),...products.values()]
}
async function main() {
  const docs=compile()
  const publicClient=createClient({projectId,dataset,useCdn:false,apiVersion,perspective:'published'})
  const old=await publicClient.fetch('*[_type in ["menuProduct","menuCollection"] && _id match "eistaxi-2026-*"]|order(_id){_id,_type,name,"slug":slug.current}')
  assert.ok(old.length,'Published inventory unavailable')
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(path.join(out,'draft-preview.json'),JSON.stringify(docs.map(doc=>({document:doc,imageFile:images.get(doc._id)})),null,2)+'\n')
  const normalized=s=>slug(s).replace(/-/g,'')
  const entries=docs.flatMap(d=>[d.name,...(d.menuEntries||[]).map(x=>x.name)].map(n=>({key:normalized(n),d})))
  const review=['# Bonn catalog staging review','','Draft source records prepared locally. All products are initially unavailable for ordering. The source entries preserve options with unconfirmed eligibility or price. The page 23 cream surcharge is recorded under the first listed Weitere Joghurt Träume item for review only.','','| Collection | Product drafts |','| --- | ---: |',...[...groups.values()].map(g=>'| '+g.name+' | '+[...products.values()].filter(p=>p.primaryCollection._ref===g._id.slice(7)).length+' |'),'','## Proposed retirement at release','','The following published IDs belong to the previous menu. Each is proposed for retirement from browsing at release. Exact-name matches are review candidates for redirects. Matching names alone do not establish recipe or option equivalence. All new records use versioned IDs. Historical orders retain their original identifiers.','','| Published ID | Name | New candidate (first exact normalized name of the same type) |','| --- | --- | --- |',...old.map(r=>'| '+r._id+' | '+r.name+' | '+(entries.find(e=>e.d._type===r._type && e.key===normalized(r.name))?.d._id.slice(7)||'Review manually')+' |')]
  fs.writeFileSync(path.join(out,'review.md'),review.join('\n')+'\n')
  console.log(products.size+' product drafts, '+groups.size+' collections, '+old.length+' existing IDs reviewed')
  if(process.env.BONN_STAGE!=='1') return
  const client=require('sanity/cli').getCliClient({apiVersion}).withConfig({useCdn:false,perspective:'raw'})
  assert.equal(client.config().projectId,projectId)
  assert.equal(client.config().dataset,dataset)
  const ids=docs.map(d=>d._id)
  const published=await client.fetch('*[_id in $ids]._id',{ids:ids.map(s=>s.slice(7))})
  assert.equal(published.length,0,'A staged ID already exists in published content')
  const existing=new Set(await client.fetch('*[_id in $ids]._id',{ids}))
  const tx=client.transaction()
  for(const doc of docs) {
    if(existing.has(doc._id)) continue
    const file=images.get(doc._id)
    if(file) {
      const asset=await client.assets.upload('image',fs.createReadStream(path.join(imageDir,file)),{filename:file})
      doc.image={_type:'image',asset:{_type:'reference',_ref:asset._id}}
    }
    tx.createIfNotExists(doc)
  }
  if(existing.size!==docs.length) await tx.commit({visibility:'sync'})
  const saved=await client.fetch('*[_id in $ids]{_id,name,position,slug,variants,menuEntries,primaryCollection,available,"asset":image.asset->_id}',{ids})
  assert.equal(saved.length,docs.length)
  for(const doc of docs){
    const row=saved.find(r=>r._id===doc._id)
    for(const field of ['name','position','slug','variants','menuEntries','primaryCollection','available']) assert.deepEqual(row[field]??null,doc[field]??null,doc._id+' '+field)
    if(images.has(doc._id)) assert.ok(row.asset,doc._id+' image')
  }
  assert.equal(await publicClient.fetch('count(*[_id in $ids])',{ids:ids.map(s=>s.slice(7))}),0)
  console.log('Verified '+saved.length+' remote drafts and published isolation.')
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
