package br.basezero.devcenter;
import android.app.*;
import android.content.*;
import android.security.keystore.*;
import android.util.Base64;
import android.widget.*;
import android.text.InputType;
import android.view.WindowManager;
import java.io.*;
import java.net.*;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import java.util.*;
import org.json.*;

final class Sync {
 private static final String API="https://api.github.com/repos/LuanMartineli/Base-zero/contents/game/dev-center/";
 private final Main host;
 private final File dir;
 private final SharedPreferences prefs;
 private final JSONObject local;
 private volatile JSONObject active;
 private boolean busy;
 private String status="Offline";
 Sync(Main a) throws Exception{
  host=a;dir=new File(a.getFilesDir(),"catalog");dir.mkdirs();
  prefs=a.getSharedPreferences("updates",0);
  local=read(bytes(a.getAssets().open("catalog.json")));
  active=local;
  try{
   JSONObject saved=read(new FileInputStream(new File(dir,"current.json")));
   for(Iterator<String> it=saved.keys();it.hasNext();){
    String key=it.next(),hash=saved.getString(key);
    if(!hash.equals(local.optString(key))&&!new File(dir,hash).isFile())throw new IOException();
   }
   active=saved;
  }catch(Exception ignored){}
 }
 private static JSONObject read(byte[] b)throws Exception{return read(new ByteArrayInputStream(b));}
 private static JSONObject read(InputStream in)throws Exception{
  JSONObject doc=new JSONObject(new String(bytes(in),"UTF-8"));
  if(doc.getInt("format")!=1)throw new IOException();
  JSONObject files=doc.getJSONObject("assets");
  if(!files.has("data.js")||files.length()>1000)throw new IOException();
  for(Iterator<String> it=files.keys();it.hasNext();){
   String key=it.next();
   if(!key.matches("data[.]js|builds/[A-Za-z0-9_.-]+[.](js|html)")||!files.getString(key).matches("[a-f0-9]{64}"))throw new IOException();
  }
  return files;
 }
 InputStream open(String path)throws IOException{
  String sha=active.optString(path,"");
  if(!sha.isEmpty()&&!sha.equals(local.optString(path,"")))return new FileInputStream(new File(dir,sha));
  return host.getAssets().open(path);
 }
 private static byte[] bytes(InputStream in)throws IOException{
  try(InputStream s=in;ByteArrayOutputStream b=new ByteArrayOutputStream()){
   byte[] buf=new byte[16384];int n;
   while((n=s.read(buf))!=-1){b.write(buf,0,n);if(b.size()>10000000)throw new IOException();}
   return b.toByteArray();
  }
 }
 private static SecretKey key()throws Exception{
  KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
  if(ks.containsAlias("catalog"))return (SecretKey)ks.getKey("catalog",null);
  KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
  gen.init(new KeyGenParameterSpec.Builder("catalog",KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
   .setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());
  return gen.generateKey();
 }
 private String credential(String input)throws Exception{
  Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
  if(input!=null){
   cipher.init(Cipher.ENCRYPT_MODE,key());
   prefs.edit().putString("iv",Base64.encodeToString(cipher.getIV(),2))
    .putString("auth",Base64.encodeToString(cipher.doFinal(input.getBytes("UTF-8")),2)).commit();
   return input;
  }
  cipher.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(prefs.getString("iv",""),2)));
  return new String(cipher.doFinal(Base64.decode(prefs.getString("auth",""),2)),"UTF-8");
 }
 private byte[] get(String path,String token)throws Exception{
  HttpURLConnection c=(HttpURLConnection)new URL(API+path+"?ref=main").openConnection();
  try{
   c.setConnectTimeout(10000);c.setReadTimeout(20000);c.setInstanceFollowRedirects(false);
   c.setUseCaches(false);c.setRequestProperty("Authorization","Bearer "+token);
   c.setRequestProperty("Accept","application/vnd.github.raw+json");
   c.setRequestProperty("User-Agent","BaseZero-DevCenter/1.2");
   int code=c.getResponseCode();
   if(code!=200)throw new IOException("HTTP "+code);
   return bytes(c.getInputStream());
  }finally{c.disconnect();}
 }
 private void store(String name,byte[] data)throws IOException{
  File tmp=File.createTempFile("sync",".part",dir);
  try{
   try(FileOutputStream out=new FileOutputStream(tmp)){out.write(data);out.getFD().sync();}
   if(!tmp.renameTo(new File(dir,name)))throw new IOException();
  }finally{tmp.delete();}
 }
 void check(String input){
  if(busy||(input==null&&!prefs.contains("auth")))return;
  busy=true;status="Consultando o GitHub…";
  new Thread(()->{
   try{
    String token=input==null?credential(null):input;
    byte[] manifest=get("catalog.json",token);
    JSONObject next=read(manifest);
    if(input!=null)credential(token);
    int count=0;
    for(Iterator<String> it=next.keys();it.hasNext();){
     String path=it.next(),hash=next.getString(path);
     if(hash.equals(local.optString(path))||new File(dir,hash).isFile())continue;
     byte[] data=get(path,token);
     byte[] digest=MessageDigest.getInstance("SHA-256").digest(data);
     StringBuilder hex=new StringBuilder();
     for(byte b:digest)hex.append(String.format(Locale.US,"%02x",b&255));
     if(!hash.equals(hex.toString()))throw new IOException();
     store(hash,data);count++;
    }
    boolean changed=!next.toString().equals(active.toString());
    store("current.json",manifest);
    host.runOnUiThread(()->{
     busy=false;status="Catálogo atualizado";
     if(changed){active=next;host.refreshCatalog();}
     if(changed||input!=null)toast(status);
    });
   }catch(Exception e){
    String msg=String.valueOf(e.getMessage()).startsWith("HTTP ")?"GitHub "+e.getMessage()+". Verifique a autorização.":"Sem sincronização. Mantida a cópia local.";
    host.runOnUiThread(()->{busy=false;status=msg;toast(msg);});
   }
  }).start();
 }
 void toast(String s){Toast.makeText(host,s,Toast.LENGTH_LONG).show();}
 void settings(){
  if(busy){toast(status);return;}
  EditText field=new EditText(host);field.setHint("Token de leitura do GitHub");
  field.setSingleLine();field.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
  field.setImportantForAutofill(2);
  boolean saved=prefs.contains("auth");
  AlertDialog d=new AlertDialog.Builder(host).setTitle("Sincronização • GitHub")
   .setMessage(status+"\n\nLuanMartineli/Base-zero\nUse um token fine-grained só para este repositório, Contents em Read-only. A consulta ocorre ao abrir a central. O planejamento fica neste celular."+(saved?"\nDeixe vazio para usar a autorização salva.":""))
   .setView(field).setPositiveButton("Sincronizar",(dialog,id)->{
    String value=field.getText().toString().trim();
    if(value.isEmpty()&&saved)check(null);
    else if(value.matches("github_pat_[A-Za-z0-9_]+"))check(value);
    else toast("Informe um token fine-grained.");
   }).setNegativeButton("Cancelar",null)
   .setNeutralButton(saved?"Desconectar":"Criar token",(dialog,id)->{
    if(saved){prefs.edit().clear().apply();status="Offline";toast("Sincronização desligada. Arquivos mantidos.");}
    else host.startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/settings/personal-access-tokens/new")));
   }).create();
  d.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);d.show();
 }
}
