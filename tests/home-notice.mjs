import assert from 'node:assert/strict';
import {homeNoticeState,homeNoticeHTML} from '../mobile/interface.js';
const queue=Object.freeze([Object.freeze({id:'a',deliveryState:'pending'}),Object.freeze({id:'b',deliveryState:'unknown',attempted:true,lastSendError:'Resposta perdida'})]);
const original=JSON.stringify(queue);
assert.equal(homeNoticeState(),null);
assert.equal(homeNoticeState({online:false}),null);
const offline=homeNoticeState({queue,online:false});assert.equal(offline.kind,'pending');assert.deepEqual(offline.title,['2 REGISTROS','AGUARDANDO ENVIO']);
assert.equal(homeNoticeState({queue,online:true}).kind,'failed');
assert.equal(homeNoticeState({queue,busy:true}).kind,'sending');
// A lost response is still pending even when the server may have accepted it.
assert.notEqual(homeNoticeState({queue:[queue[1]],busy:true}).kind,null);
const review=homeNoticeState({queue:[{deliveryState:'needs_review',error:'Revisar'}],busy:true,online:false});assert.equal(review.kind,'review');assert.equal(review.detail,'1 REGISTRO PARA REVISAR');
const validation=homeNoticeState({queue,needsNetworkLogin:true,busy:true});assert.equal(validation.kind,'validate');assert.match(homeNoticeHTML(validation),/id="validate-upload"/);
assert.equal(homeNoticeState({queue:[],syncIssue:{message:'Falha de atualização'}}).kind,'update');
assert.equal(homeNoticeState({queue:[],busy:true}),null); // No pending record: restore the context.
for(const notice of [offline,review,validation,homeNoticeState({queue,busy:true})]){
 const html=homeNoticeHTML(notice);assert.doesNotMatch(html,/context-switch|change-home-context/);assert.match(html,/aria-live="polite"/);
}
assert.doesNotMatch(homeNoticeHTML({...offline,detail:'<img src=x onerror=alert(1)>'}),/<img/);
assert.equal(JSON.stringify(queue),original);
console.log('Home notice: offline queue, lost responses, review, validation, sending, context restoration and immutable records passed.');
