self.addEventListener('push',event=>{
  let payload;
  try { payload=event.data?.json(); } catch { return; }
  if(!payload || !['attendance','change','test'].includes(payload.kind)) return;
  event.waitUntil(self.registration.showNotification(payload.title,{
    body:payload.body,tag:'max-results-'+payload.kind,
    data:{kind:payload.kind}
  }));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL('./',self.registration.scope);
  if(event.notification.data?.kind==='change') target.searchParams.set('view','team');
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if(client.url.startsWith(self.registration.scope)){
        const opened=await client.navigate(target.href);
        if(opened){await opened.focus();return;}
      }
    }
    await self.clients.openWindow(target.href);
  })());
});
