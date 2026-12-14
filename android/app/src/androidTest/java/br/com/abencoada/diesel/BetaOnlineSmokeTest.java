package br.com.abencoada.diesel;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import static org.junit.Assert.*;
public class BetaOnlineSmokeTest {
 @org.junit.Before public void requireExplicitLiveTest() {
  org.junit.Assume.assumeTrue("Live beta device tests require explicit opt-in.","true".equals(InstrumentationRegistry.getArguments().getString("beta_online_smoke")));
 }
 private MainActivity activity;
 private String evaluate(String script) throws Exception {
  java.util.concurrent.CountDownLatch latch=new java.util.concurrent.CountDownLatch(1);
  java.util.concurrent.atomic.AtomicReference<String> value=new java.util.concurrent.atomic.AtomicReference<>();
  InstrumentationRegistry.getInstrumentation().runOnMainSync(()->activity.getBridge().getWebView().evaluateJavascript(script,result->{value.set(result);latch.countDown();}));
  assertTrue(latch.await(10,java.util.concurrent.TimeUnit.SECONDS));return value.get();
 }
 private void waitFor(String expression,int seconds) throws Exception {
  for(int i=0;i<seconds*4;i++){if("true".equals(evaluate("Boolean("+expression+")")))return;Thread.sleep(250);}
  throw new AssertionError("Beta UI condition not reached: "+expression+"; status="+evaluate("document.querySelector('#login-error')?.innerText||document.querySelector('#form-error')?.innerText||document.querySelector('#status')?.innerText||''"));
 }
 @Test public void onlineLoginCatalogAndSubmission() throws Exception {
  android.app.Instrumentation instrumentation=InstrumentationRegistry.getInstrumentation();android.content.Context context=instrumentation.getTargetContext();
  assertEquals("br.com.abencoada.diesel.beta",context.getPackageName());
  String password=InstrumentationRegistry.getArguments().getString("beta_password");assertNotNull("Pass beta_password at runtime; never embed it in the APK.",password);
  android.content.Intent intent=context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);activity=(MainActivity)instrumentation.startActivitySync(intent);
  waitFor("location.origin==='https://localhost'&&document.readyState==='complete'",20);
  waitFor("document.querySelector('#login')||document.querySelector('#change-home-context')",20);
  if("true".equals(evaluate("Boolean(document.querySelector('#login'))"))){
   evaluate("document.querySelector('#login-user').value='ADMIN';document.querySelector('#login-password').value="+org.json.JSONObject.quote(password)+";document.querySelector('#login').requestSubmit();");
  }
  waitFor("document.querySelector('#change-home-context')",50);
  assertEquals("true",evaluate("Boolean(localStorage.getItem('abencoada-api-v1-auth:https://fshzxkgikiheluorcubr.supabase.co/functions/v1/abencoada-beta-api'))"));
  evaluate("document.querySelector('#change-home-context').click()");waitFor("document.querySelector('#context-form')",10);
  assertEquals("5",evaluate("document.querySelectorAll('#work-fronts option').length"));assertEquals("8",evaluate("document.querySelectorAll('#materials option').length"));assertEquals("2",evaluate("document.querySelectorAll('#locations option').length"));
  evaluate("(()=>{const f=document.querySelector('#context-form');f.elements.localCode.value=document.querySelector('#locations option').value;f.elements.materialCode.value=document.querySelector('#materials option').value;f.elements.workFront.value=document.querySelector('#work-fronts option').value;f.requestSubmit()})()");
  waitFor("document.querySelector('#change-home-context')",10);
  evaluate("document.querySelector('#open-observation').click()");waitFor("document.querySelector('#occurrence-form')",10);
  evaluate("(()=>{const f=document.querySelector('#occurrence-form');f.elements.notes.value='TESTE NOTHING PHONE - SUPABASE ONLINE - SEM FOTO';f.requestSubmit()})()");
  waitFor("document.querySelector('#status')?.innerText?.includes('Registro enviado')||document.querySelector('#status')?.innerText?.includes('REGISTRO ENVIADO')",50);
  android.os.Bundle report=new android.os.Bundle();report.putString("beta_online_smoke","HTTPS login, catalog suggestions, context and occurrence confirmed on Nothing Phone; no USB API forwarding.");instrumentation.sendStatus(0,report);
 }
 @Test public void showsFleetListsForRefuelAndChecklist() throws Exception {
  android.app.Instrumentation instrumentation=InstrumentationRegistry.getInstrumentation();android.content.Context context=instrumentation.getTargetContext();
  assertEquals("br.com.abencoada.diesel.beta",context.getPackageName());
  android.content.Intent intent=context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);activity=(MainActivity)instrumentation.startActivitySync(intent);
  waitFor("document.querySelector('[data-workflow=methods]')",40);
  evaluate("document.querySelector('[data-workflow=methods]').click()");waitFor("document.querySelector('#manual-method')",10);
  evaluate("document.querySelector('#manual-method').click()");waitFor("document.querySelector('#fleet-code [data-fleet-picker]')",10);
  assertEquals("11",evaluate("document.querySelector('#fleet-code [data-fleet-picker]').options.length"));
  evaluate("(()=>{const p=document.querySelector('#fleet-code [data-fleet-picker]');p.selectedIndex=1;p.dispatchEvent(new Event('change',{bubbles:true}))})()");
  assertEquals("true",evaluate("document.querySelector('#fleet-code').elements.fleet.value===document.querySelector('#fleet-code [data-fleet-picker]').value"));
  evaluate("document.querySelector('[data-screen=menu]').click()");waitFor("document.querySelector('[data-screen=checklist-fleet]')",10);
  evaluate("document.querySelector('[data-screen=checklist-fleet]').click()");waitFor("document.querySelector('#checklist-fleet [data-fleet-picker]')",10);
  assertEquals("false",evaluate("document.querySelector('#checklist-fleet').hidden"));
  assertEquals("11",evaluate("document.querySelector('#checklist-fleet [data-fleet-picker]').options.length"));
  evaluate("(()=>{const p=document.querySelector('#checklist-fleet [data-fleet-picker]');p.selectedIndex=1;p.dispatchEvent(new Event('change',{bubbles:true}))})()");
  assertEquals("true",evaluate("document.querySelector('#checklist-fleet').elements.fleet.value===document.querySelector('#checklist-fleet [data-fleet-picker]').value"));
  evaluate("document.querySelector('[data-screen=menu]').click()");
  android.os.Bundle report=new android.os.Bundle();report.putString("beta_fleet_lists","10 catalog fleets visible; both pickers preserve the selected code. No forms submitted or drafts replaced.");instrumentation.sendStatus(0,report);
 }
}
