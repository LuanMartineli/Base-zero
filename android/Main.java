package br.basezero.devcenter;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class Main extends Activity {
 private static final String BASE="https://appassets.androidplatform.net/";
 private WebView view;
 private Sync sync;
 void refreshCatalog(){
  if(isDestroyed())return;
  String url=view.getUrl();
  if(url!=null&&url.startsWith(BASE+"index.html")&&!url.endsWith("#plano"))view.reload();
  else notifyUser("Reabra a central para ver as novidades.");
 }
 private String pending, json;
 private void notifyUser(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
 private void save(String path,String mime,String data){
  pending=path;json=data;
  Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime);
  i.putExtra(Intent.EXTRA_TITLE,new File(path).getName());
  startActivityForResult(i,11);
 }
 @Override protected void onActivityResult(int req,int result,Intent i){
  super.onActivityResult(req,result,i);
  if(req!=11||result!=RESULT_OK||i==null||i.getData()==null||pending==null)return;
  final Uri uri=i.getData();final String file=pending,content=json;pending=json=null;
  new Thread(()->{
   try(InputStream in=content==null?getAssets().open(file):new ByteArrayInputStream(content.getBytes(StandardCharsets.UTF_8));
       OutputStream out=getContentResolver().openOutputStream(uri)){
    byte[] buf=new byte[32768];int n;
    while((n=in.read(buf))!=-1)out.write(buf,0,n);
   }catch(Exception e){runOnUiThread(()->notifyUser("Não foi possível salvar o arquivo."));return;}
   runOnUiThread(()->notifyUser("Arquivo salvo."));
  }).start();
 }
 private static String type(String path){
  if(path.endsWith(".js"))return "application/javascript";
  if(path.endsWith(".html"))return "text/html";
  if(path.endsWith(".css"))return "text/css";
  if(path.endsWith(".png"))return "image/png";
  if(path.endsWith(".pdf"))return "application/pdf";
  if(path.endsWith(".csv"))return "text/csv";
  if(path.endsWith(".zip"))return "application/zip";
  return "text/plain";
 }
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  try{sync=new Sync(this);}catch(Exception ignored){notifyUser("Catálogo local em uso.");}
  getWindow().setStatusBarColor(0xff11151a);
  view=new WebView(this);view.setBackgroundColor(0xff0c0f13);
  WebSettings s=view.getSettings();
  s.setCacheMode(WebSettings.LOAD_NO_CACHE);
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setSupportMultipleWindows(false);
  view.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onJsPrompt(WebView v,String url,String message,String value,JsPromptResult result){
    if(url.startsWith(BASE+"index.html")&&message.equals("catalog-sync")){
     result.confirm("");if(sync!=null)sync.settings();else notifyUser("Sincronização indisponível.");return true;
    }
    if(url.startsWith(BASE+"index.html")&&message.equals("export-plan")){
     result.confirm("");save("base-zero-plano.json","application/json",value);return true;
    }
    return false;
   }
  });
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(u.toString().startsWith(BASE)){
     String path=u.getPath().substring(1);
     if(path.contains(".."))return true;
     if(path.endsWith(".zip")||path.endsWith(".csv")||path.endsWith(".pdf")){
      save(path,type(path),null);return true;
     }
     return false;
    }
    if("https".equals(u.getScheme())&&r.isForMainFrame()){
     try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){notifyUser("Abra o link em um navegador.");}
    }
    return true;
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(u.toString().startsWith(BASE)){
     String path=u.getPath().substring(1);
     if(!path.contains(".."))try{
      return new WebResourceResponse(type(path),null,sync==null?getAssets().open(path):sync.open(path));
     }catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
   }
  });
  setContentView(view);
  view.loadUrl(BASE+"index.html");
  if(sync!=null)sync.check(null);
 }
 @Override public void onBackPressed(){
  if(view.canGoBack())view.goBack();else super.onBackPressed();
 }
 @Override protected void onPause(){view.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();view.onResume();}
 @Override protected void onDestroy(){view.destroy();super.onDestroy();}
}
