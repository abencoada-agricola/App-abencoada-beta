package br.com.abencoada.diesel;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.json.JSONObject;
import static org.junit.Assert.*;
public class BetaStateInspectionTest {
 private String evaluate(MainActivity activity,String script) throws Exception {
  java.util.concurrent.CountDownLatch latch=new java.util.concurrent.CountDownLatch(1);
  java.util.concurrent.atomic.AtomicReference<String> value=new java.util.concurrent.atomic.AtomicReference<>();
  InstrumentationRegistry.getInstrumentation().runOnMainSync(()->activity.getBridge().getWebView().evaluateJavascript(script,result->{value.set(result);latch.countDown();}));
  assertTrue(latch.await(10,java.util.concurrent.TimeUnit.SECONDS));return value.get();
 }
 @Test public void reportsWebQueueWithoutChangingStorage() throws Exception {
  android.app.Instrumentation instrumentation=InstrumentationRegistry.getInstrumentation();
  android.content.Context context=instrumentation.getTargetContext();
  assertEquals("br.com.abencoada.diesel.beta",context.getPackageName());
  android.content.Intent intent=context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
  intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
  MainActivity activity=(MainActivity)instrumentation.startActivitySync(intent);
  for(int i=0;i<40;i++){if(evaluate(activity,"location.origin+':'+document.readyState").contains("https://localhost:complete"))break;Thread.sleep(250);}
  evaluate(activity,"(()=>{const r=indexedDB.open('abencoada-diesel-mobile',1);r.onupgradeneeded=()=>{r.transaction.abort();window.__betaReadOnlyReport={error:'storage-unavailable'}};r.onsuccess=()=>{try{const d=r.result,t=d.transaction(['queue','meta'],'readonly'),q=t.objectStore('queue').getAll(),m=t.objectStore('meta').getAll();t.oncomplete=()=>{window.__betaReadOnlyReport={queue:q.result.length,drafts:m.result.filter(x=>x.key.endsWith(':draft')&&x.value&&Object.keys(x.value).length).length,title:document.title,screen:document.querySelector('#app')?.innerText?.slice(0,160)};d.close()}}catch(e){window.__betaReadOnlyReport={error:'storage-unavailable'}}};r.onerror=()=>{window.__betaReadOnlyReport={error:'storage-unavailable'}}})()");
  String result="null";for(int i=0;i<40;i++){result=evaluate(activity,"JSON.stringify(window.__betaReadOnlyReport||null)");if(!result.equals("\"null\"")&&!result.equals("null"))break;Thread.sleep(250);}
  assertFalse(result.contains("storage-unavailable"));assertFalse(result.equals("\"null\""));
  android.os.Bundle bundle=new android.os.Bundle();bundle.putString("beta_web_state",result);instrumentation.sendStatus(0,bundle);
 }
 @Test public void preservesAndReportsNativeQueue() throws Exception {
  android.content.Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
  assertEquals("br.com.abencoada.diesel.beta",context.getPackageName());
  java.lang.reflect.Field lockField=Class.forName("br.com.abencoada.diesel.OfflineStore").getDeclaredField("LOCK");lockField.setAccessible(true);
  java.lang.reflect.Method readMethod=Class.forName("br.com.abencoada.diesel.OfflineStore").getDeclaredMethod("read",android.content.Context.class);readMethod.setAccessible(true);
  synchronized(lockField.get(null)){
   JSONObject state=(JSONObject)readMethod.invoke(null,context);
   android.os.Bundle report=new android.os.Bundle();
   report.putString("beta_native_state",new JSONObject().put("queue",state.optJSONArray("queue")==null?0:state.getJSONArray("queue").length()).put("acks",state.optJSONArray("acks")==null?0:state.getJSONArray("acks").length()).put("apiBase",state.optString("url")).toString());
   InstrumentationRegistry.getInstrumentation().sendStatus(0,report);
  }
 }
}
