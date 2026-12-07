(() => {
 'use strict';
 const cfg=window.VOWLEE_SUPABASE, form=document.getElementById('orderForm');
 if(!cfg||!form||!window.supabase)return;
 const db=window.supabase.createClient(cfg.url,cfg.publishableKey);
 const filesInput=document.getElementById('photos'), preview=document.getElementById('photoPreview'), status=document.getElementById('formStatus');
 const prices={'4':49,'8':99,'12':129};
 const wa='918610704653';
 const say=(s,bad=false)=>{status.textContent=s;status.style.borderLeftColor=bad?'#9d293b':'var(--gold)';status.style.color=bad?'#8d2638':'#5d4b43';};
 filesInput.addEventListener('change',()=>{preview.replaceChildren();for(const f of [...filesInput.files]){if(!f.type.startsWith('image/'))continue;const img=document.createElement('img');img.alt=f.name;img.src=URL.createObjectURL(f);preview.append(img);}});
 const params=new URLSearchParams(location.search);if(prices[params.get('package')])form.elements.package.value=params.get('package');
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const data=new FormData(form), count=String(data.get('package')), files=[...filesInput.files];
  if(!prices[count])return say('Please choose a photo package.',true);
  if(files.length!==Number(count))return say(`This package requires exactly ${count} photos. You selected ${files.length}.`,true);
  for(const f of files){if(!['image/jpeg','image/png','image/webp'].includes(f.type))return say('Only JPG, PNG and WEBP images are accepted.',true);if(f.size>10*1024*1024)return say(`${f.name} exceeds the 10 MB limit.`,true);}
  const submit=form.querySelector('[type=submit]');submit.disabled=true;submit.textContent='Uploading securely…';
  try{
   let {data:sessionData,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;
   if(!sessionData.session){const {error}=await db.auth.signInAnonymously();if(error)throw new Error('Customer upload sign-in is not enabled. Enable Anonymous Sign-Ins in Supabase Authentication.');}
   const {data:userData,error:userError}=await db.auth.getUser();if(userError||!userData.user)throw userError||new Error('Secure upload session could not be created.');
   const owner=userData.user.id;
   const eventMap={'Birthday':'birthday','Wedding':'wedding','Anniversary':'anniversary','Proposal / Love Story':'proposal','Memories':'love_story','Other celebration':'custom'};
   const {data:order,error:orderError}=await db.from('orders').insert({owner_id:owner,customer_name:String(data.get('customer')).trim(),customer_email:String(data.get('email')||'').trim()||null,customer_phone:String(data.get('phone')).trim(),recipient_name:String(data.get('featured')||'').trim()||null,event_type:eventMap[data.get('type')]||'custom',event_date:String(data.get('date')||'')||null,language:'ta-en',personal_message:String(data.get('message')||'').trim()||null,photo_count:Number(count),package_price:prices[count],status:'pending'}).select('id,reference_code,created_at').single();
   if(orderError)throw orderError;
   for(let i=0;i<files.length;i++){
    const file=files[i],ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];
    const path=`${owner}/${order.id}/${String(i+1).padStart(2,'0')}-${crypto.randomUUID()}.${ext}`;
    const {error:uploadError}=await db.storage.from('vowlee-order-photos').upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;
    const {error:recordError}=await db.from('order_photos').insert({order_id:order.id,storage_path:path,original_filename:file.name,content_type:file.type,file_size_bytes:file.size});if(recordError)throw recordError;
   }
   const lines=['VOWLEE — NEW WEBSITE ORDER',`Reference ID: ${order.reference_code}`,`Order ID: ${order.id}`,`Customer: ${data.get('customer')}`,`Email: ${data.get('email')||'Not provided'}`,`WhatsApp: ${data.get('phone')}`,`Celebration: ${data.get('type')}`,`Name(s): ${data.get('featured')||'Not provided'}`,`Date: ${data.get('date')||'Not provided'}`,`Package: ${count} photos — ₹${prices[count]}`,`Photos securely stored: ${files.length}`,`Message: ${data.get('message')||'Not provided'}`,'Please check this order in the private VOWLEE Studio admin dashboard.'];
   say(`Order uploaded successfully.
Reference ID: ${order.reference_code}
${files.length} photos stored privately. WhatsApp is opening; review the message and press Send.`);
   const url=`https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;window.open(url,'_blank','noopener');form.reset();preview.replaceChildren();
  }catch(err){console.error('VOWLEE order error',err);say(err.message||'Upload failed. Please try again.',true);}
  finally{submit.disabled=false;submit.textContent='Upload photos & send order ↗';}
 });
})();
