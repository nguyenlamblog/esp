const $=id=>document.getElementById(id);
const PAGES=[['home','index.html','fa-house','Trang chủ'],['temp','temp/','fa-temperature-half','Nhiệt độ & độ ẩm'],['clock','clock/','fa-clock','Đồng hồ & báo thức'],['music','musicplayer/','fa-music','Âm nhạc'],['radar','radar/','fa-satellite-dish','Radar khoảng cách'],['door','door/','fa-door-open','Cửa tự động']];
(function(){
  const b=document.body.dataset,base=b.base||'',s=$('side');if(!s)return;
  s.innerHTML=`<div class="brand"><div class="ico"><i class="fa-solid ${b.icon}"></i></div><div><b>CHANGLIN</b><small>${b.label}</small></div></div>
  <nav class="nav">${PAGES.map(p=>`<a href="${base}${p[1]}" class="${p[0]===b.page?'on':''}"><i class="fa-solid ${p[2]}"></i>${p[3]}</a>`).join('')}${b.qr?`<a onclick="toggleQR(true)"><i class="fa-solid fa-qrcode"></i>Mã QR truy cập</a>`:''}</nav>
  ${b.node?`<div class="node">${b.node}<div><span class="dot off" id="sidebarNodeDot"></span><span id="sidebarNodeStatus">Ngoại tuyến</span></div></div>`:''}`;
  if(b.qr){const m=document.createElement('div');m.className='modal';m.id='qrModal';
    m.innerHTML=`<div class="card"><button class="x" onclick="toggleQR(false)"><i class="fa-solid fa-xmark"></i></button><h2>Quét mã QR để truy cập</h2><p class="mu" style="font-size:12px;margin:4px 0 0">${b.qrdesc||''}</p><img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(b.qr)}" alt="QR"><div class="url">${b.qr}</div><button class="btn acc" style="width:100%" onclick="toggleQR(false)">Đóng</button></div>`;
    m.onclick=e=>{if(e.target===m)toggleQR(false)};document.body.appendChild(m);}
})();
function toggleQR(on){$('qrModal').classList.toggle('show',on)}
function addLog(t){const l=$('logBox');if(!l)return;l.insertAdjacentHTML('beforeend',`<div>[${new Date().toLocaleTimeString('vi-VN')}] ${t}</div>`);while(l.children.length>100)l.removeChild(l.firstChild);l.scrollTop=l.scrollHeight}
function setNode(on,label){const d=$('sidebarNodeDot'),t=$('sidebarNodeStatus');if(d)d.className='dot '+(on?'on':'off');if(t)t.textContent=on?'Trực tuyến':'Ngoại tuyến';const n=$('nodeStatusVal');if(n){n.textContent=on?'Trực tuyến':'Ngoại tuyến';n.className='v sm '+(on?'ok':'mu')}}
function setConn(ok,msg){const c=$('connStatus');c.textContent=msg;$('connDot').className='dot '+(ok?'on':'off')}
const ARC='M20 100A80 80 0 0 1 180 100';
function gaugeHTML(id,min,max){return `<div class="gauge"><svg viewBox="0 0 200 112"><path d="${ARC}" fill="none" stroke="#edf0f6" stroke-width="16" stroke-linecap="round"/><path id="${id}-f" d="${ARC}" fill="none" stroke="#10b981" stroke-width="16" stroke-linecap="round" stroke-dasharray="0 252" style="transition:stroke-dasharray .3s,stroke .3s"/></svg><div class="gv" id="${id}-v">--</div></div><div class="gl"><span>${min}</span><span>${max}</span></div>`}
function setGauge(id,pct,color,text){pct=Math.max(0,Math.min(1,pct));const f=$(id+'-f');f.setAttribute('stroke-dasharray',`${(pct*251.3).toFixed(1)} 252`);f.setAttribute('stroke',color);$(id+'-v').textContent=text}
const refLines={id:'refLines',afterDatasetsDraw(c,_,o){(o.lines||[]).forEach(l=>{const y=c.scales.y.getPixelForValue(l.v),a=c.chartArea,x=c.ctx;x.save();x.strokeStyle=l.c;x.setLineDash([5,4]);x.lineWidth=1.2;x.beginPath();x.moveTo(a.left,y);x.lineTo(a.right,y);x.stroke();x.setLineDash([]);x.fillStyle=l.c;x.font='600 10px Plus Jakarta Sans';x.textAlign='right';x.fillText(l.t,a.right-4,y-4);x.restore()})}};
function lineChart(id,sets,o={}){
  const sc={x:{grid:{display:false},ticks:{maxTicksLimit:5,color:'#94a3b8',font:{size:10},maxRotation:0}},y:{min:o.min,max:o.max,grid:{color:'#eef1f6'},border:{display:false},ticks:{color:'#94a3b8',font:{size:10}}}};
  if(o.y2)sc.y2={position:'right',min:o.y2.min,max:o.y2.max,grid:{drawOnChartArea:false},border:{display:false},ticks:{color:'#94a3b8',font:{size:10}}};
  return new Chart($(id),{type:'line',plugins:[refLines],data:{labels:[],datasets:sets.map(s=>({label:s.l,data:[],borderColor:s.c,backgroundColor:s.c+'1f',fill:true,tension:.35,pointRadius:0,pointHoverRadius:4,borderWidth:2.2,yAxisID:s.y||'y'}))},
  options:{responsive:true,maintainAspectRatio:false,animation:false,interaction:{mode:'index',intersect:false},plugins:{refLines:{lines:o.lines},legend:{display:sets.length>1,labels:{usePointStyle:true,boxWidth:8,font:{size:11}}},tooltip:{backgroundColor:'#0f172a',padding:10,cornerRadius:8}},scales:sc}});
}
function pushChart(ch,vals,max=60){ch.data.labels.push(new Date().toLocaleTimeString('vi-VN'));vals.forEach((v,i)=>ch.data.datasets[i].data.push(v));if(ch.data.labels.length>max){ch.data.labels.shift();ch.data.datasets.forEach(d=>d.data.shift())}ch.update('none')}
function mqttConnect(prefix,topics,onMsg){
  const c=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:prefix+'_'+Math.random().toString(16).substr(2,8),clean:true});
  c.on('connect',()=>{setConn(true,'Đã kết nối');addLog('Đã kết nối tới EMQX Broker.');c.subscribe(topics,e=>{if(!e)addLog('Đã đăng ký các topic.')})});
  c.on('error',e=>{setConn(false,'Lỗi kết nối');addLog('Lỗi MQTT: '+e.message)});
  c.on('close',()=>setConn(false,'Mất kết nối'));
  c.on('message',(t,p)=>onMsg(t,p.toString().trim()));return c;
}
