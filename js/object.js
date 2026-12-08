/* Home page data object (desktop): one particle cloud that changes shape with each section. Canvas 2D, no libraries.
   Below 1000px it only draws a faint drifting-dot layer that fades on scroll. */
(function(){
  var cv=document.getElementById('obj');if(!cv||!cv.getContext)return;
  var cx=cv.getContext('2d'),root=document.documentElement;
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N=innerWidth<700?1400:2600;
  var rnd=(function(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}})(7);
  function fr(u){return .1+.92*Math.pow(1-u,1.55)}
  function fy(u){return -1+u*1.9}
  function frac(v){return v-Math.floor(v)}
  function cl(v,a,b){return v<a?a:v>b?b:v}
  /* funnel: stage leak points and pass rates (today vs improved) */
  var U=[.17,.35,.53,.71],K1=[.55,.62,.55,.45],K2=[.8,.85,.8,.72];
  var RINGS=[0,U[0],U[1],U[2],U[3],1];
  var seed=new Float32Array(N),ang=new Float32Array(N),ring=new Float32Array(N),e1=new Uint8Array(N),e2=new Uint8Array(N),Q=new Float32Array(N*4),rj=new Int8Array(N),pu=new Float32Array(N);
  var fx=[0,0,0,0],fTop=0,fBot=0,won=0,phase=0,scanU=-1,cyc0=performance.now();
  var tB=new Float32Array(N*3),gB=new Int8Array(N),tG=new Float32Array(N*3),gG=new Int8Array(N),tS=new Float32Array(N*3),gS=new Uint8Array(N);
  /* Faddom tiers: conversion = wins / leads */
  var conv=[23/458,30/1452,4/1698,0],avg=57/4273,BX=[-.84,-.28,.28,.84],BW=.15,Y0=.68,HM=1.5;
  var BH=conv.map(function(c){return Math.max(.03,c/conv[0]*HM)}),AH=avg/conv[0]*HM;
  var SAT=[[0,0,0],[1.08,-.28,.12],[-.62,-.38,.88],[-.5,.42,-.9]],CR=.36,SR=.17;
  function sph(o,k,r){var z=rnd()*2-1,p=rnd()*6.2832,q=Math.sqrt(1-z*z);o[k]=r*q*Math.cos(p);o[k+1]=r*z;o[k+2]=r*q*Math.sin(p)}
  var tot=0,j;for(j=0;j<6;j++)tot+=fr(RINGS[j]);
  var bw=0;for(j=0;j<4;j++)bw+=BH[j]+.12;
  for(var i=0;i<N;i++){
    var k=i*3,q=[rnd(),rnd(),rnd(),rnd()],x;
    seed[i]=rnd();ang[i]=rnd()*6.2832;Q[i*4]=q[0];Q[i*4+1]=q[1];Q[i*4+2]=q[2];Q[i*4+3]=q[3];
    x=0;while(x<4&&q[x]<K1[x])x++;e1[i]=x;
    x=0;while(x<4&&q[x]<K2[x])x++;e2[i]=x;
    ring[i]=-1;
    if(rnd()<.22){var p=rnd()*tot;for(j=0;j<5;j++){p-=fr(RINGS[j]);if(p<=0)break}ring[i]=RINGS[j];rj[i]=j}
    /* bars */
    var r=rnd();
    if(r<.15){gB[i]=-1;if(rnd()<.5){tB[k]=-1.2+2.4*rnd();tB[k+2]=[-.45,-.15,.15,.45][rnd()*4|0]}else{tB[k]=-1.2+(rnd()*6|0)*.48;tB[k+2]=-.45+.9*rnd()}tB[k+1]=Y0}
    else if(r<.21){gB[i]=-2;var ax=-1.2+2.4*rnd();tB[k]=Math.floor(ax*10)/10+rnd()*.055;tB[k+1]=Y0-AH;tB[k+2]=-.3}
    else{var pw=rnd()*bw,b=0;for(;b<3;b++){pw-=BH[b]+.12;if(pw<=0)break}gB[i]=b;
      var t=rnd()*2-1;if(rnd()<.4)t=t<0?-1:1;
      if(rnd()<.18){tB[k]=BX[b]+(rnd()*2-1)*BW;tB[k+1]=Y0-BH[b];tB[k+2]=(rnd()*2-1)*BW}
      else{var s=rnd()*4|0,yy=Y0-rnd()*BH[b];tB[k+1]=yy;
        if(s===0){tB[k]=BX[b]-BW;tB[k+2]=t*BW}else if(s===1){tB[k]=BX[b]+BW;tB[k+2]=t*BW}else if(s===2){tB[k]=BX[b]+t*BW;tB[k+2]=-BW}else{tB[k]=BX[b]+t*BW;tB[k+2]=BW}}}
    /* graph */
    r=rnd();
    if(r<.36){gG[i]=0;sph(tG,k,CR)}
    else if(r<.72){var n=1+((r-.36)/.12|0);gG[i]=n;sph(tG,k,SR);tG[k]+=SAT[n][0];tG[k+1]+=SAT[n][1];tG[k+2]+=SAT[n][2]}
    else gG[i]=4+(rnd()*3|0);
    /* sphere */
    var sy=1-2*(i+.5)/N,sr=Math.sqrt(1-sy*sy),th=i*2.39996;
    tS[k]=.95*sr*Math.cos(th);tS[k+1]=.95*sy;tS[k+2]=.95*sr*Math.sin(th);gS[i]=rnd()<.07?1:0;
  }
  var icp=new Uint8Array(N),FOUND=0,XR=1.3,YT=-2,hlQ=-1,hovQ=-1,opQ=-1;
  var QC=[[-.66,-.36,.18],[.06,-.62,-.44],[.7,-.3,.24],[-.3,.16,-.56],[.46,.3,-.3],[-.56,.56,.36],[.24,.62,.52],[-.04,.04,.66]];
  var cG=new Int8Array(N),cP=new Float32Array(N*3);
  function gs(){return (rnd()+rnd()+rnd()-1.5)*.34}
  for(i=0;i<N;i++){icp[i]=rnd()<.22?1:0;var g=rnd()<.12?-1:i%QC.length;cG[i]=g;var k3=i*3;
    if(g<0){sph(cP,k3,.95*Math.cbrt(rnd()))}else{cP[k3]=QC[g][0]+gs();cP[k3+1]=QC[g][1]+gs();cP[k3+2]=QC[g][2]+gs()}}
  var PN=360,pile=[];for(i=0;i<PN;i++){var Lq=Math.sqrt((i+1)/PN),Rb=.24*Lq,pr=Rb*Math.sqrt(rnd()),pa=rnd()*6.2832;pile.push([pr*Math.cos(pa),.34*Lq*(1-pr/Rb)*Math.sqrt(rnd()),pr*Math.sin(pa)])}
  var hlB=-1,hlN=-1;
  var o={x:0,y:0,z:0,a:0,c:0};
  function funnel(i,t,all){
    var u,th,F=all?1:FOUND,ic=icp[i];
    if(ring[i]>=0){u=ring[i];th=ang[i];o.x=fr(u)*Math.cos(th);o.y=fy(u);o.z=fr(u)*Math.sin(th);o.a=.28;o.c=0;return}
    var v=frac(seed[i]+t*.07)*1.3-.3,e=0,b4=i*4,r,y;
    while(e<4&&Q[b4+e]<(ic?K1[e]+(.97-K1[e])*F:K1[e]-.1*F))e++;
    if(v<pu[i]-.5&&e===4)won++;pu[i]=v;
    th=ang[i]+Math.max(v,0)*2.4;
    if(v<0){var a=(v+.3)/.3,ea=a*a,x0=(frac(seed[i]*13.7)*2-1)*XR,z0=(frac(seed[i]*5.3)-.5)*.7,y0=YT-frac(seed[i]*3.1)*.3;
      o.x=x0+(fr(0)*Math.cos(th)-x0)*ea;o.y=y0+(fy(0)-y0)*ea;o.z=z0+(fr(0)*Math.sin(th)-z0)*ea;o.a=.15+.55*a;o.c=0;return}
    u=v;var hc=ic&&F>.5&&u>.07;
    if(e<4&&u>U[e]){var d=(u-U[e])/.22;if(d>1){o.a=0;o.x=o.y=o.z=0;return}r=fr(U[e])+d*.75;y=fy(U[e])+d*d*.6;o.a=.6*(1-d);o.c=2}
    else{r=fr(u);y=fy(u);o.a=hc?.95:.78;o.c=hc||(e===4&&u>U[3])?1:0;
      if(hc&&F<1&&!all)o.a=.95+.05*Math.sin(t*12);
      if(e===4&&u>.9){y+=(u-.9)*2.6;o.a*=1-(u-.9)/.1}}
    o.x=r*Math.cos(th);o.y=y;o.z=r*Math.sin(th);
  }
  function shape(s,i,t){
    var k=i*3;
    if(s===3){var g3=cG[i],wb3=.012*Math.sin(t*1.1+seed[i]*9);o.x=cP[k]+wb3;o.y=cP[k+1]+wb3*.7;o.z=cP[k+2];
      if(g3<0){o.a=.22;o.c=0;return}
      if(hlQ<0){o.a=.7;o.c=0;return}
      if(g3===hlQ){var pl=1+.07*Math.sin(t*3),C=QC[g3];o.x=C[0]+(o.x-C[0])*pl;o.y=C[1]+(o.y-C[1])*pl;o.z=C[2]+(o.z-C[2])*pl;o.a=.95;o.c=1}else{o.a=.28;o.c=0}return}
    if(s===0){funnel(i,t,false);return}
    if(s===4){funnel(i,t,true);return}
    if(s===1){o.x=tB[k];o.y=tB[k+1];o.z=tB[k+2];var g=gB[i];
      if(g===-1){o.a=.28;o.c=0}else if(g===-2){o.a=.8;o.c=2}else{o.a=.85;o.c=(g===0||g===hlB)?1:0;if(hlB>=0&&g!==hlB&&g!==0)o.a=.4}
      var w=Math.sin(t*1.3+seed[i]*6)*.006;o.x+=w;return}
    if(s===2){var g2=gG[i];
      if(g2<4){o.x=tG[k];o.y=tG[k+1];o.z=tG[k+2];var br=1+.03*Math.sin(t*2+g2);o.x*=g2?1:br;o.y*=g2?1:br;o.z*=g2?1:br;o.a=.8;o.c=(g2===0&&hlN<1)||g2===hlN?1:0;if(hlN>=0&&g2!==hlN)o.a=.45;return}
      var n=g2-3,S=SAT[n],L=Math.sqrt(S[0]*S[0]+S[1]*S[1]+S[2]*S[2]),v=frac(seed[i]+t*.2),f=CR/L+v*(1-(CR+SR)/L);
      var jx=Math.cos(ang[i])*.018,jz=Math.sin(ang[i])*.018;
      o.x=S[0]*f+jx;o.y=S[1]*f+jz;o.z=S[2]*f+jx;o.a=.55*Math.sin(v*3.1416);o.c=n===hlN?1:0;return}
    var b=1+.035*Math.sin(tS[k+1]*5+t*1.4);o.x=tS[k]*b;o.y=tS[k+1]*b;o.z=tS[k+2]*b;o.a=.55;o.c=gS[i];
  }
  var LB={
    0:[[0,'leads','scored automatically'],[U[0],'MQL','routed to the right rep'],[U[1],'SQL','worked by fit, best first'],[U[2],'opportunity','priced the day of the demo'],[U[3],'proposal','in this week\'s forecast'],[1,'won','fed back into the model']],
    1:[[BX[0],Y0+.12,-.62,'Prime ICP','5.0%'],[BX[1],Y0+.12,-.62,'Strong ICP','2.1%'],[BX[2],Y0+.12,-.62,'ACP','0.2%'],[BX[3],Y0+.12,-.62,'Out of scope','0%'],[-1.05,Y0-AH-.09,-.3,'avg 1.3%','']],
    2:[[0,.5,0,'CRM',''],[SAT[1][0],SAT[1][1]-.28,SAT[1][2],'Lead flow',''],[SAT[2][0],SAT[2][1]-.28,SAT[2][2],'Channels',''],[SAT[3][0],SAT[3][1]-.28,SAT[3][2],'Reporting','']]
  };
  LB[4]=LB[0];
  var CAP=["<b>fig. 1</b> Leads come in from everywhere. ICP analysis finds the ones that fit; with the targeting right, more of them close.",
    "<b>fig. 2</b> Faddom's leads by tier. Prime ICP converts at 3.8x the average.",
    "<b>fig. 3</b> The system I run: your CRM at the core, with lead flow, channels and reporting built on it.",
    "<b>fig. 4</b> Each question has its own cluster. Hover one to light it up.",
    "<b>fig. 5</b> The right leads, worked first. More of them close."];
  var cap=document.getElementById('objcap'),capS=-1;
  var secs=[].slice.call(document.querySelectorAll('[data-shape]')),sp=document.querySelector('.objspace'),ft=document.querySelector('footer');
  var W,H,D,buf=[],cnt=[];for(j=0;j<15;j++){buf.push(new Float32Array((N+400)*3));cnt.push(0)}
  function size(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*D|0;cv.height=H*D|0}
  size();addEventListener('resize',function(){size();if(reduced)draw()});
  var mx=0,my=0,dYaw=0,dPit=0,vY=0,drag=null,dragged=false;
  var rmx=-1e4,rmy=-1e4,hA=[0,0,0,0,0,0],hovW=-1,hovSeen=false;
  addEventListener('mousemove',function(e){mx=e.clientX/W-.5;my=e.clientY/H-.5;rmx=e.clientX*D;rmy=e.clientY*D;if(reduced)draw()},{passive:true});
  cv.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;drag={x:e.clientX,y:e.clientY};cv.classList.add('drag');cv.setPointerCapture(e.pointerId);
    if(!dragged){dragged=true;try{if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'object-drag / home',title:document.title,event:true})}catch(x){}}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};vY=dx*.008;dYaw+=vY;dPit=cl(dPit+dy*.005,-.5,.6);if(reduced)draw()});
  function up(){drag=null;cv.classList.remove('drag')}
  setInterval(function(){cv.style.cursor=hovW>=0&&!drag?'help':''},120);
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  [].forEach.call(document.querySelectorAll('.xr'),function(r,k){r.addEventListener('mouseenter',function(){hlB=k});r.addEventListener('mouseleave',function(){hlB=-1})});
  [].forEach.call(document.querySelectorAll('#faq details'),function(d,k){var sm=d.querySelector('summary');sm.addEventListener('mouseenter',function(){hovQ=k});sm.addEventListener('mouseleave',function(){hovQ=-1});d.addEventListener('toggle',function(){if(d.open)opQ=k;else if(opQ===k)opQ=-1})});
  [].forEach.call(document.querySelectorAll('.sv'),function(r,k){r.addEventListener('mouseenter',function(){hlN=k});r.addEventListener('mouseleave',function(){hlN=-1})});
  var SB=[];for(j=0;j<110;j++)SB.push([rnd(),rnd(),.4+rnd()*.6,rnd()<.14]);
  var sOff=false;
  function subtle(dt){
    var f=1-cl(scrollY/(H*.4),0,1);
    if(f<=0){if(!sOff){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);sOff=true}return}sOff=false;
    var dark=root.getAttribute('data-theme')!=='light';
    cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
    for(var n=0;n<SB.length;n++){var p=SB[n];p[1]+=dt*.022*p[2];if(p[1]>1.05){p[1]=-.05;p[0]=rnd()}
      var yy=p[1],xx=p[0]+(.5-p[0])*yy*.45,al=f*Math.sin(Math.PI*cl(yy,0,1))*(p[3]?.6:(dark?.42:.34));
      cx.globalAlpha=al;cx.fillStyle=p[3]?(dark?'#f2c56a':'#2459d6'):(dark?'#9fb6ff':'#2b3245');var sz=(p[3]?2.2:1.6)*D;
      cx.fillRect(xx*W*D-sz/2,yy*H*D-sz/2,sz,sz)}
    cx.globalAlpha=1;
  }
  function ease(v){return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2}
  function angD(a,b){var d=(b-a)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;return d}
  var spin=0,last=0,t0=performance.now();
  var COL={dark:['#9fb6ff','#f2c56a','#f29e7a'],light:['#2b3245','#2459d6','#e0662b']};
  function draw(now){
    now=now||performance.now();var dt=Math.min(.05,(now-last)/1000);last=now;
    var t=reduced?0:(now-t0)/1000;
    if(W<1000){subtle(dt);if(!reduced)requestAnimationFrame(draw);return}
    var ct=reduced?99:(now-cyc0)/1000;
    var fv=cl((ct-3.5)/1.6,0,1);FOUND=fv*fv*(3-2*fv);hlQ=hovQ>=0?hovQ:opQ;
    if(!reduced&&!drag){spin+=dt*.2+vY;vY*=.92}else if(drag)spin+=0;
    /* scroll state */
    var focus=H*.5,idx=0;for(var s=0;s<secs.length;s++)if(secs[s].getBoundingClientRect().top<=focus)idx=s;
    var A=+secs[idx].getAttribute('data-shape'),B=A,w=0;
    if(idx<secs.length-1){w=cl(1-(secs[idx+1].getBoundingClientRect().top-focus)/(H*.35),0,1);B=+secs[idx+1].getAttribute('data-shape')}
    w=ease(w);
    var dom=w<.5?A:B;if(dom!==capS&&cap){capS=dom;cap.style.opacity=0;setTimeout(function(){cap.innerHTML=CAP[capS]+'<br><span>drag to rotate</span>';cap.style.opacity=1},200)}
    if(cap&&ft)cap.style.visibility=ft.getBoundingClientRect().top<H-10?'hidden':'visible';
    /* layout */
    var mob=W<1000,ox,oy,S,ga=1,la=1,tx0=-1e9;
    if(!mob){var cr=Math.max(0,(W-1240)/2)+28+Math.min(560,W*.46);ox=(cr+W)/2+10;oy=H*.5;S=Math.min((W-cr)/2.9,H*.3,280);XR=Math.max(.6,(ox-cr-30)/S/1.15);YT=-(oy-70)/S;tx0=cr+24}
    else{var r=sp.getBoundingClientRect(),c0=r.top+r.height/2,kk=cl((50-r.top)/(H*.6),0,1);ox=W*.4;oy=c0+(H*.5-c0)*kk;S=Math.min(W*.28,r.height*.38);ga=1-kk;la=(1-kk)*(1-kk)}
    if(ga<.01){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);if(!reduced)requestAnimationFrame(draw);return}
    var wb=(A===1?1-w:0)+(B===1?w:0);
    var by=-.24+.12*Math.sin(t*.45);
    var yaw=spin+dYaw+angD(spin+dYaw,by+dYaw*.0)*wb+mx*.35,pit=.3+dPit+my*.14-.08*wb;
    var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),spn=Math.sin(pit),Dp=3.4;
    var dark=root.getAttribute('data-theme')!=='light',col=dark?COL.dark:COL.light;
    for(j=0;j<15;j++)cnt[j]=0;
    for(var i=0;i<N;i++){
      shape(A,i,t);var ax=o.x,ay=o.y,az=o.z,aa=o.a,ac=o.c;
      if(w>0&&B!==A){shape(B,i,t);var e=w;ax+=(o.x-ax)*e;ay+=(o.y-ay)*e;az+=(o.z-az)*e;aa+=(o.a-aa)*e;ac=e<.5?ac:o.c}
      if(aa<.02)continue;
      var x1=ax*cy-az*sy,z1=ax*sy+az*cy,y2=ay*cp-z1*spn,z2=ay*spn+z1*cp;
      var pp=Dp/(Dp+z2),px=ox+x1*S*pp,py=oy+y2*S*pp;
      if(px<-5||py<-5||px>W+5||py>H+5)continue;
      var fe=(px-tx0)/64;if(fe<=0)continue;if(fe<1){aa*=fe;if(aa<.06)continue}
      aa*=.5+.5*cl(1-(z2+1.2)/2.4,0,1);
      var lv=Math.min(4,aa*5|0),bi=ac*5+lv,n3=cnt[bi]*3,bf=buf[bi];
      bf[n3]=px*D;bf[n3+1]=py*D;bf[n3+2]=(ac===1?2.1:1.6)*D*(.7+.6*pp);cnt[bi]++;
    }
    var wf=((A===0||A===4)?1-w:0)+((B===0||B===4)?w:0),np=Math.min(PN,won*.25|0);
    if(wf>.03)for(var q=0;q<np;q++){var P3=pile[q],qx=P3[0],qy=1.42-P3[1],qz=P3[2],x1q=qx*cy-qz*sy,z1q=qx*sy+qz*cy,y2q=qy*cp-z1q*spn,z2q=qy*spn+z1q*cp,ppq=Dp/(Dp+z2q);
      var pxq=ox+x1q*S*ppq,feq=(pxq-tx0)/64;if(feq<=0)continue;var lvq=Math.min(4,.85*wf*5*Math.min(1,feq)|0),biq=5+lvq,nq=cnt[biq]*3,bq=buf[biq];bq[nq]=(ox+x1q*S*ppq)*D;bq[nq+1]=(oy+y2q*S*ppq)*D;bq[nq+2]=1.9*D;cnt[biq]++}
    cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
    cx.globalCompositeOperation=dark?'lighter':'source-over';
    for(j=0;j<15;j++){if(!cnt[j])continue;var c=j/5|0,l=j%5;cx.fillStyle=col[c];cx.globalAlpha=ga*(dark?(.25+l*.19):(.25+l*.17));var bf2=buf[j];
      for(var m=0;m<cnt[j];m++){var q3=m*3,sz=bf2[q3+2];cx.fillRect(bf2[q3]-sz/2,bf2[q3+1]-sz/2,sz,sz)}}
    cx.globalCompositeOperation='source-over';
    /* labels */
    var fs=(mob?10:11.5)*D;cx.font=(dark?'500 ':'600 ')+fs+'px '+(dark?"'JetBrains Mono',monospace":"Inter,sans-serif");cx.textBaseline='middle';
    var dim=dark?'rgba(232,234,240,':'rgba(21,26,38,',gold=dark?'rgba(242,197,106,':'rgba(36,89,214,';
    [[A,1-w],[B,w]].forEach(function(p,pi){
      if(pi===1&&B===A)return;var L=LB[p[0]],al=p[1]*la;if(!L||al<.05)return;al=A===B?la:al;
      L.forEach(function(lb){var X,Y,Z;
        if(lb.length===3){/* funnel: screen-aligned, right side */var u=lb[0];X=fr(u)+.14;Y=fy(u)+(u===1?.02:0);Z=0;
          var y3=Y*cp,z3=Y*spn,p3=Dp/(Dp+z3),tx=(ox+X*S*p3)*D,ty=(oy+y3*S*p3)*D,li=L.indexOf(lb),tw=cx.measureText(lb[1]).width;cx.textAlign='left';
          var aw=cx.measureText(lb[2]).width,ax=Math.min(tx,W*D-18*D-aw),ay=ty+fs*1.45;
          var hit=al>.5&&((rmx>tx-8*D&&rmx<tx+tw+8*D&&Math.abs(rmy-ty)<11*D)||(hA[li]>.3&&rmx>ax-8*D&&rmx<ax+aw+8*D&&Math.abs(rmy-ay)<11*D));
          if(hit&&hovW!==li){hovW=li;if(!hovSeen){hovSeen=true;try{if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'funnel-hover / home',title:document.title,event:true})}catch(x){}}}
          if(!hit&&hovW===li)hovW=-1;
          hA[li]+=((hit?1:0)-hA[li])*(reduced?1:.14);
          cx.fillStyle=dim+((.55+.4*hA[li])*al)+')';cx.fillText(lb[1],tx,ty);
          if(hA[li]>.02){cx.fillStyle=gold+(hA[li]*al)+')';cx.fillText(lb[2],ax,ay-(1-hA[li])*5*D)}
          cx.fillStyle=dim+(.25*al)+')';cx.fillRect((ox+(fr(u)+.02)*S*p3)*D,(oy+y3*S*p3)*D,(.09*S*p3)*D,D);return}
        X=lb[0];Y=lb[1];Z=lb[2];var x1=X*cy-Z*sy,z1=X*sy+Z*cy,y2=Y*cp-z1*spn,z2=Y*spn+z1*cp,p3=Dp/(Dp+z2);
        var sx=(ox+x1*S*p3)*D,syy=(oy+y2*S*p3)*D;cx.textAlign='center';if(sx/D-cx.measureText(lb[3]+'').width/D/2<tx0)return;
        cx.fillStyle=dim+(.7*al)+')';cx.fillText(lb[3],sx,syy);
        if(lb[4]){cx.fillStyle=(dark?'rgba(242,197,106,':'rgba(36,89,214,')+(.9*al)+')';cx.fillText(lb[4],sx,syy+fs*1.3)}});
    });
    cx.globalAlpha=1;
    if(!reduced)requestAnimationFrame(draw);
  }
  if(reduced){draw();addEventListener('scroll',function(){draw()},{passive:true})}else requestAnimationFrame(draw);
})();
