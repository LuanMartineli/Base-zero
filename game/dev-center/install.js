const installButton=document.querySelector('#install')
let offer
installButton.hidden=matchMedia('(display-mode: standalone)').matches
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 offer=event
 installButton.hidden=false
})
window.addEventListener('appinstalled',()=>installButton.hidden=true)
installButton.onclick=async()=>{
 if(offer){
  const promptEvent=offer
  offer=null
  await promptEvent.prompt()
  if((await promptEvent.userChoice).outcome==='accepted')installButton.hidden=true
  return
 }
 document.querySelector('article').innerHTML='<h2>Instalar no Android</h2><p>Abra esta página no Chrome. Toque em ⋮ e escolha <b>Adicionar à tela inicial</b>. Se aparecer <b>Instalar</b>, confirme. Se aparecer apenas <b>Criar atalho</b>, essa opção abre a central pelo navegador.</p><p>Esta prévia depende do ambiente de desenvolvimento. Para abrir jogos, mantenha a conexão e a sessão ativas.</p>'
 document.querySelector('dialog').showModal()
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
