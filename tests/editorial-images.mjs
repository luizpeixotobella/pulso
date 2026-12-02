import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import sharp from 'sharp';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRequire } from 'node:module';
const req=createRequire(import.meta.url);
function load(path){const mod={exports:{}};const code=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;vm.runInNewContext(code,{exports:mod.exports,require:name=>name==='@/lib/pulso-editorial-images'?load('src/lib/pulso-editorial-images.ts'):name==='next/link'?({children,...props})=>React.createElement('a',props,children):name==='next/image'?({src,alt,width,height,style})=>React.createElement('img',{src,alt,width,height,style}):name==='next/navigation'?{useRouter:()=>({refresh(){}})}:req(name)});return mod.exports;}
const {getPulsoEditorialImage}=load('src/lib/pulso-editorial-images.ts');
const {PostCard}=load('src/app/solos/pulso/feed/feed-client.tsx');
for(const id of ['e8686462-f21f-4617-b003-1cba6f064e3d','5b90beea-70e9-4f10-89e7-a2e04a0fb601','5b90beea-70e9-4f10-89e7-a2e04a0fb602','7834d67f-eab7-4b41-9e98-c56c598c03a1']){
 const media=getPulsoEditorialImage(id,'public');assert.ok(media);assert.equal(getPulsoEditorialImage(id,'limited'),null);assert.equal(getPulsoEditorialImage(id,'private'),null);
 const file='public'+media.src; const meta=await sharp(file).metadata();assert.equal(meta.format,'webp');assert.equal(meta.width,1536);assert.equal(meta.height,1024);assert.equal(meta.exif,undefined);assert.ok(fs.statSync(file).size<1048576);
 const post={id,body:'Texto original preservado',createdAt:'2026-11-02T00:00:00Z',own:false,authorName:'Luigi',handle:null,visibility:'public',topicTitle:null,imageUrl:media.src,imageAlt:media.alt,imageGenerated:true,imageBytes:null,commentsEnabled:true,original:null,reactions:{},ownReactions:[],comments:[]};
 const guest=renderToStaticMarkup(React.createElement(PostCard,{post,canInteract:false,readOnly:true}));
 const member=renderToStaticMarkup(React.createElement(PostCard,{post,canInteract:true}));
 for(const html of [guest,member]){assert.ok(html.includes(media.src));assert.ok(html.includes(media.alt));assert.ok(html.includes('Ilustração gerada por IA'));assert.ok(!html.includes('WebP privado'));assert.ok(html.includes('Texto original preservado'));assert.equal((html.match(/<img /g)||[]).length,1);assert.ok(html.indexOf('<img ')<html.indexOf('Texto original preservado'));}
}
assert.equal(getPulsoEditorialImage('unknown','public'),null);assert.equal(getPulsoEditorialImage('toString','public'),null);
console.log('PASS: four public-only reviewed assets; WebP/size/metadata; same guest/member image, alt and AI label; original text unchanged; no duplicate image or private promotion');
const {getPulsoEditorialVideo}=load('src/lib/pulso-editorial-images.ts');
const videoId='d8d5c148-70b1-4be8-95cd-0587c6b3f205';
const video=getPulsoEditorialVideo(videoId,'public');assert.ok(video);
for(const visibility of ['limited','private',undefined])assert.equal(getPulsoEditorialVideo(videoId,visibility),null);
for(const id of ['unknown','toString','7834d67f-eab7-4b41-9e98-c56c598c03a1'])assert.equal(getPulsoEditorialVideo(id,'public'),null);
const illustration=getPulsoEditorialImage(videoId,'public');assert.ok(illustration);
const videoPost={id:videoId,body:'Discussão do episódio',createdAt:'2026-11-05T00:00:00Z',own:false,authorName:'Luigi',handle:null,visibility:'public',topicTitle:null,imageUrl:illustration.src,imageAlt:illustration.alt,imageGenerated:true,imageBytes:null,commentsEnabled:true,original:null,reactions:{},ownReactions:[],comments:[]};
for(const canInteract of [false,true]){
 const html=renderToStaticMarkup(React.createElement(PostCard,{post:videoPost,canInteract}));
 assert.equal((html.match(/<video /g)||[]).length,1);assert.ok(html.includes(video.src));assert.ok(html.includes('preload="none"'));assert.ok(html.includes('controls=""'));assert.ok(!html.includes('autoPlay'));assert.ok(!html.includes('autoplay'));assert.ok(html.includes('poster="'+illustration.src+'"'));assert.ok(html.includes(video.caption));assert.equal((html.match(/<img /g)||[]).length,0);
}
const limited=renderToStaticMarkup(React.createElement(PostCard,{post:{...videoPost,visibility:'limited',imageUrl:null},canInteract:false}));
assert.ok(!limited.includes('<video '));assert.ok(!limited.includes(video.src));
console.log('PASS: commissioned video only on its public post; guest/member parity; no autoplay or eager fetch; AI poster; private/unknown IDs rejected');

const solId='c2ea3f84-6ec8-4c9a-a05e-75273c4af1c0';
const solImage=getPulsoEditorialImage(solId,'public');
const solVideo=getPulsoEditorialVideo(solId,'public');
assert.equal(solImage.screenshot,true);
for(const visibility of ['limited','private',undefined]){
 assert.equal(getPulsoEditorialImage(solId,visibility),null);
 assert.equal(getPulsoEditorialVideo(solId,visibility),null);
}
assert.ok(fs.statSync('public'+solVideo.src).size>10000);
const solMeta=await sharp('public'+solImage.src).metadata();
assert.deepEqual([solMeta.width,solMeta.height,solMeta.exif],[1280,960,undefined]);
for(const canInteract of [false,true]){
 const post={...videoPost,id:solId,imageUrl:solImage.src,imageAlt:solImage.alt,imageGenerated:false,imageScreenshot:true};
 const html=renderToStaticMarkup(React.createElement(PostCard,{post,canInteract}));
 assert.equal((html.match(/<video /g)||[]).length,1);
 assert.ok(html.includes(solVideo.src)&&html.includes('preload="none"'));
 assert.ok(html.includes('Captura real')&&!html.includes('Ilustração gerada por IA'));
}

const auroraId='65e1959d-5ede-49e7-962d-caa61363051b';
const auroraImage=getPulsoEditorialImage(auroraId,'public');
assert.ok(auroraImage);
for(const visibility of ['limited','private',undefined]) assert.equal(getPulsoEditorialImage(auroraId,visibility),null);
const auroraMeta=await sharp('public'+auroraImage.src).metadata();
assert.deepEqual([auroraMeta.format,auroraMeta.width,auroraMeta.height,auroraMeta.exif],['webp',448,576,undefined]);
assert.ok(fs.statSync('public'+auroraImage.src).size<1048576);
for(const canInteract of [false,true]){
 const post={...videoPost,id:auroraId,imageUrl:auroraImage.src,imageAlt:auroraImage.alt,imageGenerated:true};
 const html=renderToStaticMarkup(React.createElement(PostCard,{post,canInteract}));
 assert.ok(html.includes(auroraImage.src)&&html.includes(auroraImage.alt));
 assert.ok(html.includes('Ilustração gerada por IA'));
 assert.equal((html.match(/<img /g)||[]).length,1);
}
console.log('PASS: Aurora fictional portrait is public-only, metadata-free, and available to guest/member');

const conflictPostId='768d7e35-00e0-4765-8140-68d42ea013d5';
const conflictImage=getPulsoEditorialImage(conflictPostId,'public');
assert.ok(conflictImage);
assert.equal(getPulsoEditorialImage(conflictPostId,'private'),null);
const conflictMeta=await sharp('public'+conflictImage.src).metadata();
assert.deepEqual([conflictMeta.format,conflictMeta.width,conflictMeta.height,conflictMeta.exif],['webp',1536,864,undefined]);
assert.ok(fs.statSync('public'+conflictImage.src).size<1048576);
console.log('PASS: conflict editorial image public-only and metadata-free');
