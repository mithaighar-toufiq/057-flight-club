
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var LS="tousi057.data";
function seed(){
 var d=function(days){var x=new Date();x.setDate(x.getDate()+days);return x.toISOString().slice(0,10);};
 return{
  deals:[
   {id:"deal_1",from:"HYD",to:"DXB",airline:"Sample Airways",date:d(21),price:8999,was:14999},
   {id:"deal_2",from:"BLR",to:"DEL",airline:"Demo Air",date:d(12),price:3299,was:5499},
   {id:"deal_3",from:"MAA",to:"SIN",airline:"Sample Airways",date:d(34),price:11499,was:18999},
   {id:"deal_4",from:"BOM",to:"GOI",airline:"ClubJet (sample)",date:d(8),price:2499,was:4200},
   {id:"deal_5",from:"HYD",to:"BLR",airline:"Demo Air",date:d(5),price:1899,was:3100},
   {id:"deal_6",from:"DEL",to:"BKK",airline:"Sample Airways",date:d(45),price:13999,was:21500}
  ],
  members:[
   {id:"mem_1",name:"Demo Member",email:"demo@example.com",home:"HYD",joined:d(-30)}
  ],
  alerts:[],notifications:[],seq:100};
}
var data;
try{data=JSON.parse(localStorage.getItem(LS)||"null")||seed();}catch(e){data=seed();}
function save(){try{localStorage.setItem(LS,JSON.stringify(data));}catch(e){}}
function msg(t,k){var m=$("msg");m.textContent=t;m.className=k||"";}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function inr(n){return "₹"+Number(n).toLocaleString("en-IN");}
function offPct(d){return d.was>d.price?Math.round((1-d.price/d.was)*100):0;}
function validCode(v){return /^[A-Z]{3}$/.test(v);}
function nextId(p){data.seq++;return p+"_"+data.seq;}
// tabs
Array.prototype.forEach.call(document.querySelectorAll("nav button"),function(b){
 b.addEventListener("click",function(){
  Array.prototype.forEach.call(document.querySelectorAll("nav button"),function(x){x.classList.toggle("active",x===b);});
  ["deals","members","alerts"].forEach(function(t){$("tab-"+t).hidden=t!==b.getAttribute("data-tab");});
 });});
function render(){
 $("stDeals").textContent=data.deals.length;
 $("stMembers").textContent=data.members.length;
 $("stAlerts").textContent=data.alerts.length;
 $("stBest").textContent=data.deals.length?Math.max.apply(null,data.deals.map(offPct))+"% off":"—";
 renderDeals();renderMembers();renderAlerts();save();
}
function renderDeals(){
 var q=$("dealSearch").value.trim().toLowerCase(),sort=$("dealSort").value;
 var list=data.deals.filter(function(d){
   return !q||(d.from+" "+d.to+" "+d.airline).toLowerCase().indexOf(q)>=0;});
 list.sort(function(a,b){
   if(sort==="priceAsc")return a.price-b.price;
   if(sort==="priceDesc")return b.price-a.price;
   if(sort==="date")return a.date<b.date?-1:1;
   return offPct(b)-offPct(a);});
 $("dealsEmpty").hidden=list.length>0;
 $("dealGrid").innerHTML=list.map(function(d){
  return '<article class="deal"><span class="off">'+offPct(d)+'% OFF</span>'+
   '<div class="route">'+esc(d.from)+' <span>to</span> '+esc(d.to)+"</div>"+
   '<div class="price">'+inr(d.price)+'</div><span class="was">'+inr(d.was)+"</span>"+
   "<p>"+esc(d.airline)+" · departs "+esc(d.date)+"</p><p>Simulated sample fare — not bookable.</p>"+
   '<button class="ghost small" data-edit-deal="'+d.id+'">Edit</button>'+
   '<button class="danger small" data-del-deal="'+d.id+'">Delete</button>'+
   '<button class="small" data-watch="'+d.id+'">Watch price</button></article>';}).join("");
 bind("[data-edit-deal]",function(id){editDeal(id);});
 bind("[data-del-deal]",function(id){
   data.deals=data.deals.filter(function(d){return d.id!==id;});render();msg("Deal deleted.","ok");});
 bind("[data-watch]",function(id){
   var d=data.deals.find(function(x){return x.id===id;});if(!d)return;
   document.querySelector('[data-tab="alerts"]').click();
   $("aFrom").value=d.from;$("aTo").value=d.to;$("aMax").value=d.price;
   msg("Alert form pre-filled for "+d.from+" to "+d.to+". Pick a member and create it.","ok");});
}
function bind(sel,fn){Array.prototype.forEach.call(document.querySelectorAll(sel),function(b){
 b.addEventListener("click",function(){fn(b.getAttribute(sel.slice(1,-1)));});});}
function editDeal(id){
 var d=data.deals.find(function(x){return x.id===id;});if(!d)return;
 $("dId").value=d.id;$("dFrom").value=d.from;$("dTo").value=d.to;$("dAirline").value=d.airline;
 $("dDate").value=d.date;$("dPrice").value=d.price;$("dWas").value=d.was;
 $("dealFormTitle").textContent="Edit deal "+d.from+" to "+d.to;
}
function clearDealForm(){$("dId").value="";["dFrom","dTo","dAirline","dDate","dPrice","dWas"].forEach(function(i){$(i).value="";});
 $("dealFormTitle").textContent="Add a simulated deal";}
$("dealSave").addEventListener("click",function(){
 var from=$("dFrom").value.trim().toUpperCase(),to=$("dTo").value.trim().toUpperCase(),
     airline=$("dAirline").value.trim(),date=$("dDate").value,
     price=parseInt($("dPrice").value,10),was=parseInt($("dWas").value,10);
 if(!validCode(from)||!validCode(to)){msg("Airport codes must be exactly 3 letters (e.g. HYD, DXB).","err");return;}
 if(from===to){msg("From and To airports must be different.","err");return;}
 if(airline.length<2){msg("Enter an airline name.","err");return;}
 if(!date){msg("Pick a departure date.","err");return;}
 if(isNaN(price)||price<=0){msg("Deal price must be a positive amount in ₹.","err");return;}
 if(isNaN(was)||was<=price){msg("Usual price must be higher than the deal price (otherwise it is not a deal).","err");return;}
 var id=$("dId").value;
 if(id){var d=data.deals.find(function(x){return x.id===id;});
   if(!d){msg("That deal was deleted — form cleared, add it as a new deal.","err");clearDealForm();render();return;}
   Object.assign(d,{from:from,to:to,airline:airline,date:date,price:price,was:was});
   msg("Deal updated: "+from+" to "+to+" at "+inr(price)+".","ok");}
 else{data.deals.push({id:nextId("deal"),from:from,to:to,airline:airline,date:date,price:price,was:was});
   msg("Simulated deal added: "+from+" to "+to+" at "+inr(price)+".","ok");}
 clearDealForm();render();checkAlerts(false);
});
$("dealCancel").addEventListener("click",clearDealForm);
$("dealSearch").addEventListener("input",renderDeals);
$("dealSort").addEventListener("change",renderDeals);
// members
function renderMembers(){
 $("membersEmpty").hidden=data.members.length>0;
 $("membersTable").hidden=data.members.length===0;
 $("membersBody").innerHTML=data.members.map(function(m){
  return "<tr><td>"+esc(m.name)+"</td><td>"+esc(m.email)+"</td><td>"+esc(m.home)+"</td><td>"+esc(m.joined)+"</td>"+
   '<td><button class="ghost small" data-edit-mem="'+m.id+'">Edit</button>'+
   '<button class="danger small" data-del-mem="'+m.id+'">Delete</button></td></tr>';}).join("");
 bind("[data-edit-mem]",function(id){var m=data.members.find(function(x){return x.id===id;});if(!m)return;
   $("mId").value=m.id;$("mName").value=m.name;$("mEmail").value=m.email;$("mHome").value=m.home;
   $("memberFormTitle").textContent="Edit member "+m.name;});
 bind("[data-del-mem]",function(id){
   data.members=data.members.filter(function(m){return m.id!==id;});
   data.alerts=data.alerts.filter(function(a){return a.memberId!==id;});
   render();msg("Member and their alerts deleted.","ok");});
 $("aMember").innerHTML=data.members.length?
   data.members.map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+"</option>";}).join(""):
   '<option value="">— add a member first —</option>';
}
function clearMemberForm(){$("mId").value="";["mName","mEmail","mHome"].forEach(function(i){$(i).value="";});
 $("memberFormTitle").textContent="Add member";}
$("memberSave").addEventListener("click",function(){
 var name=$("mName").value.trim(),email=$("mEmail").value.trim().toLowerCase(),
     home=$("mHome").value.trim().toUpperCase(),id=$("mId").value;
 if(name.length<2){msg("Enter the member's full name.","err");return;}
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg("That email address does not look valid.","err");return;}
 if(!validCode(home)){msg("Home airport must be a 3-letter code (e.g. HYD).","err");return;}
 var dup=data.members.find(function(m){return m.email===email&&m.id!==id;});
 if(dup){msg("A member with that email already exists ("+dup.name+").","err");return;}
 if(id){var m=data.members.find(function(x){return x.id===id;});
   if(!m){msg("That member was deleted — form cleared, add them as a new member.","err");clearMemberForm();render();return;}
   Object.assign(m,{name:name,email:email,home:home});msg("Member updated.","ok");}
 else{data.members.push({id:nextId("mem"),name:name,email:email,home:home,joined:new Date().toISOString().slice(0,10)});
   msg("Member added: "+name+".","ok");}
 clearMemberForm();render();
});
$("memberCancel").addEventListener("click",clearMemberForm);
// alerts
function memberName(id){var m=data.members.find(function(x){return x.id===id;});return m?m.name:"(deleted)";}
function matchingDeal(a){
 var hits=data.deals.filter(function(d){return d.from===a.from&&d.to===a.to&&d.price<=a.max;});
 hits.sort(function(x,y){return x.price-y.price;});return hits[0]||null;
}
function renderAlerts(){
 $("alertsEmpty").hidden=data.alerts.length>0;
 $("alertsTable").hidden=data.alerts.length===0;
 $("alertsBody").innerHTML=data.alerts.map(function(a){
  var hit=matchingDeal(a);
  return "<tr><td>"+esc(memberName(a.memberId))+"</td><td>"+esc(a.from)+" to "+esc(a.to)+"</td><td>"+inr(a.max)+"</td>"+
   "<td>"+(hit?"Triggered — "+inr(hit.price)+" available (simulated)":"Watching…")+"</td>"+
   '<td><button class="danger small" data-del-alert="'+a.id+'">Delete</button></td></tr>';}).join("");
 bind("[data-del-alert]",function(id){data.alerts=data.alerts.filter(function(a){return a.id!==id;});
   render();msg("Alert deleted.","ok");});
 $("notifEmpty").hidden=data.notifications.length>0;
 $("notifList").innerHTML=data.notifications.slice().reverse().map(function(n){
   return '<div class="alert-hit">'+esc(n)+"</div>";}).join("");
}
$("alertSave").addEventListener("click",function(){
 var memberId=$("aMember").value,from=$("aFrom").value.trim().toUpperCase(),
     to=$("aTo").value.trim().toUpperCase(),max=parseInt($("aMax").value,10);
 if(!memberId){msg("Add a member first, then create an alert for them.","err");return;}
 if(!validCode(from)||!validCode(to)){msg("Route codes must be exactly 3 letters each.","err");return;}
 if(from===to){msg("From and To must be different airports.","err");return;}
 if(isNaN(max)||max<=0){msg("Target price must be a positive amount in ₹.","err");return;}
 data.alerts.push({id:nextId("alert"),memberId:memberId,from:from,to:to,max:max});
 render();msg("Price alert created for "+memberName(memberId)+": "+from+" to "+to+" at or below "+inr(max)+".","ok");
 checkAlerts(false);
});
function checkAlerts(announce){
 var hits=0;
 data.alerts.forEach(function(a){
   var d=matchingDeal(a);
   if(d){hits++;
     var note="SIMULATED ALERT for "+memberName(a.memberId)+": "+a.from+" to "+a.to+
       " is "+inr(d.price)+" (target "+inr(a.max)+", "+d.airline+", departs "+d.date+
       "). In a real club this would be an email — here nothing was sent.";
     if(data.notifications.indexOf(note)<0)data.notifications.push(note);
   }});
 data.notifications=data.notifications.slice(-20);
 renderAlerts();save();
 if(announce!==false)msg(hits?hits+" alert(s) triggered — see simulated notifications below.":
   "Checked all alerts: no deal is at or below target yet.",hits?"ok":"err");
 return hits;
}
$("checkAlerts").addEventListener("click",function(){checkAlerts(true);});
$("resetDemo").addEventListener("click",function(){
 data=seed();clearDealForm();clearMemberForm();render();
 msg("Demo data reset to the original simulated deals and member.","ok");});
render();
window.__tousi057={getData:function(){return data;},checkAlerts:checkAlerts,render:render};
})();
