import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createClient} from '@sanity/client';
import project from '../studio/project.json' with {type:'json'};

const dir = 'output/bonn-image-qa';
const backup = path.join(dir, 'previous-draft-images.json');
assert.equal(project.projectId, 'aes6x3b4');
assert.equal(project.dataset, 'production');
assert.ok(process.env.SANITY_AUTH_TOKEN, 'Studio staging token required');
const client = createClient({...project, apiVersion:'2025-02-19', useCdn:false,
  perspective:'raw', token:process.env.SANITY_AUTH_TOKEN});
const files = fs.readdirSync(dir).filter(file => /^\d+-\d+\.png$/.test(file));
assert.equal(files.length, 83);
const inputs = files.map(file => {
  const bytes = fs.readFileSync(path.join(dir,file));
  assert.equal(bytes.readUInt32BE(16),1600);
  assert.equal(bytes.readUInt32BE(20),1600);
  const hash = createHash('sha1').update(bytes).digest('hex');
  return {file,id:'drafts.bonn-v1-item-'+path.basename(file,'.png'),asset:'image-'+hash+'-1600x1600-png'};
});
const ids = inputs.map(i => i.id);
const query = '*[_type=="menuProduct" && _id in $ids]{_id,_rev,image,slug}';
const drafts = await client.fetch(query,{ids});
assert.equal(drafts.length, inputs.length,'Draft inventory mismatch');
if (!fs.existsSync(backup)) fs.writeFileSync(backup,JSON.stringify({project, drafts},null,2),{flag:'wx'});
const previous = JSON.parse(fs.readFileSync(backup)).drafts;
const existing = new Set(await client.fetch('*[_id in $assets]._id',{assets:inputs.map(i=>i.asset)}));
const tx = client.transaction();
let count = 0;
for (const item of inputs) {
  const doc = drafts.find(d=>d._id===item.id);
  if(doc.image?.asset?._ref===item.asset) continue;
  assert.deepEqual(doc.image,previous.find(d=>d._id===item.id)?.image,'Image has changed since backup: '+item.id);
  if (!existing.has(item.asset)) {
    const uploaded = await client.assets.upload('image',fs.createReadStream(path.join(dir,item.file)),{filename:'bonn-'+item.file});
    assert.equal(uploaded._id,item.asset);
  }
  tx.patch(doc._id,p=>p.ifRevisionId(doc._rev).set({image:{_type:'image',asset:{_type:'reference',_ref:item.asset}}}));
  count++;
}
if(count) await tx.commit({visibility:'sync'});
const saved=await client.fetch(query,{ids});
for(const item of inputs) assert.equal(saved.find(d=>d._id===item.id)?.image?.asset?._ref,item.asset);
console.log('Verified '+saved.length+' draft image references.');
