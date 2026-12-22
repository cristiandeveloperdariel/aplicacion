// Motor v2.2: rÃ©gimen de mercado (tendencia / lateral), multi-temporalidad, soportes y resistencias, stops por estructura.
(function(root){
const isNum=x=>typeof x==='number'&&Number.isFinite(x);
const validPeriod=p=>isNum(p)&&p>0&&Number.isInteger(p);
const ema=(a,p)=>{
  if(!Array.isArray(a)||a.length===0||!validPeriod(p))return[];
  if(!isNum(a[0]))return Array(a.length).fill(NaN);
  const k=2/(p+1),o=[a[0]];
  for(let i=1;i<a.length;i++){if(!isNum(a[i])||!isNum(o[i-1])){o.push(NaN);continue}o.push(a[i]*k+o[i-1]*(1-k))}
  return o;
};
const sma=(a,p)=>{
  if(!Array.isArray(a)||!validPeriod(p))return[];
  return a.map((_,i)=>{if(i<p-1)return NaN;let s=0;for(let j=i-p+1;j<=i;j++){if(!isNum(a[j]))return NaN;s+=a[j]}return s/p});
};
function rsi(c,p=14){
  const n=Array.isArray(c)?c.length:0,o=Array(n).fill(NaN);if(!validPeriod(p)||n<=p)return o;let g=0,l=0;
  for(let i=1;i<=p;i++){if(!isNum(c[i])||!isNum(c[i-1]))return o;const d=c[i]-c[i-1];d>0?g+=d:l-=d}g/=p;l/=p;o[p]=l===0?100:100-100/(1+g/l);
  for(let i=p+1;i<n;i++){if(!isNum(c[i])||!isNum(c[i-1]))return o;const d=c[i]-c[i-1];g=(g*(p-1)+Math.max(d,0))/p;l=(l*(p-1)+Math.max(-d,0))/p;o[i]=l===0?100:100-100/(1+g/l)}return o;
}
function macd(c){if(!Array.isArray(c)||!c.length)return[];const f=ema(c,12),s=ema(c,26);if(!f.length||!s.length)return[];const m=f.map((x,i)=>isNum(x)&&isNum(s[i])?x-s[i]:NaN),sg=ema(m,9);return m.map((x,i)=>isNum(x)&&isNum(sg[i])?x-sg[i]:NaN)}
function atrAdx(h,l,c,p=14){
  const n=Array.isArray(c)?c.length:0,atr=Array(n).fill(NaN),adx=Array(n).fill(NaN),dx=Array(n).fill(NaN);
  if(!validPeriod(p)||n<=p||!Array.isArray(h)||!Array.isArray(l)||h.length!==n||l.length!==n)return{atr,adx};
  const tr=[0],pdm=[0],mdm=[0];for(let i=1;i<n;i++){if(!isNum(h[i])||!isNum(l[i])||!isNum(c[i])||!isNum(h[i-1])||!isNum(l[i-1])||!isNum(c[i-1]))return{atr:Array(n).fill(NaN),adx:Array(n).fill(NaN)};tr.push(Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1])));const up=h[i]-h[i-1],dn=l[i-1]-l[i];pdm.push(up>dn&&up>0?up:0);mdm.push(dn>up&&dn>0?dn:0)}
  let a=0,P=0,M=0;for(let i=1;i<=p;i++){a+=tr[i];P+=pdm[i];M+=mdm[i]}atr[p]=a/p;const calc=i=>{const pi=a>0?100*P/a:0,mi=a>0?100*M/a:0;dx[i]=100*Math.abs(pi-mi)/((pi+mi)||1)};calc(p);
  for(let i=p+1;i<n;i++){a=a-a/p+tr[i];P=P-P/p+pdm[i];M=M-M/p+mdm[i];atr[i]=a/p;calc(i)}if(n<2*p)return{atr,adx};let s=0;for(let i=p;i<2*p;i++)s+=dx[i];adx[2*p-1]=s/p;for(let i=2*p;i<n;i++)adx[i]=(adx[i-1]*(p-1)+dx[i])/p;return{atr,adx};
}
function bands(c,p=20,k=2){if(!Array.isArray(c)||!validPeriod(p)||!isNum(k))return{up:[],lo:[]};const m=sma(c,p),up=[],lo=[];c.forEach((_,i)=>{if(i<p-1||!isNum(m[i])){up.push(NaN);lo.push(NaN);return}let s=0;for(let j=i-p+1;j<=i;j++){if(!isNum(c[j])){up.push(NaN);lo.push(NaN);return}s+=(c[j]-m[i])**2}const sd=Math.sqrt(s/p);up.push(m[i]+k*sd);lo.push(m[i]-k*sd)});return{up,lo}}
const W=5;
function pivots(h,l){const n=Math.min(Array.isArray(h)?h.length:0,Array.isArray(l)?l.length:0),ph=Array(n).fill(false),pl=Array(n).fill(false);for(let k=W;k<n-W;k++){if(!isNum(h[k])||!isNum(l[k]))continue;let a=true,b=true;for(let j=k-W;j<=k+W;j++){if(j===k)continue;if(!isNum(h[j])||!isNum(l[j])){a=false;b=false;break}if(h[j]>=h[k])a=false;if(l[j]<=l[k])b=false}ph[k]=a;pl[k]=b}return{ph,pl}}
function build(cs){if(!Array.isArray(cs)||!cs.length)return{cs:[],h:[],l:[],c:[],ema50:[],ema200:[],rsi:[],macd:[],atr:[],adx:[],vol:[],volMa:[],bbUp:[],bbLo:[],ph:[],pl:[],htf:null};const h=cs.map(x=>x?.h),l=cs.map(x=>x?.l),c=cs.map(x=>x?.c),v=cs.map(x=>x?.v),aa=atrAdx(h,l,c),b=bands(c),pv=pivots(h,l);return{cs,h,l,c,ema50:ema(c,50),ema200:ema(c,200),rsi:rsi(c),macd:macd(c),atr:aa.atr,adx:aa.adx,vol:v,volMa:sma(v,20),bbUp:b.up,bbLo:b.lo,ph:pv.ph,pl:pv.pl,htf:null}}
function makeHtf(cs,dur){if(!Array.isArray(cs)||!cs.length||!isNum(dur)||dur<=0)return null;for(let i=0;i<cs.length;i++){const x=cs[i];if(!x||!isNum(x.t)||!isNum(x.o)||!isNum(x.h)||!isNum(x.l)||!isNum(x.c)||(i>0&&x.t<cs[i-1].t))return null}const I=build(cs),dirs=cs.map((_,j)=>{const s=signalAt(I,j,true);return!s||Math.abs(s.score)<30?0:Math.sign(s.score)});return{dirs,close:cs.map(x=>x.t+dur)}}
function htfDirAt(I,i){if(!I||!I.htf||!Array.isArray(I.cs)||!I.cs[i]||!isNum(I.cs[i].t))return 0;const t=I.cs[i].t+(isNum(I.tfMs)?I.tfMs:0),cl=I.htf.close;if(!Array.isArray(cl)||!Array.isArray(I.htf.dirs)||!cl.length)return 0;let lo=0,hi=cl.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(cl[m]<=t){r=m;lo=m+1}else hi=m-1}return r<0?0:I.htf.dirs[r]}
const TH=60,RR=2;
function hasValidIndicators(I,i){if(!I||!Array.isArray(I.cs)||!Array.isArray(I.c)||!Array.isArray(I.h)||!Array.isArray(I.l))return false;const n=I.c.length;if(!Number.isInteger(i)||i<210||i>=n||i<1||I.cs.length!==n||I.h.length!==n||I.l.length!==n)return false;for(const k of['ema50','ema200','rsi','macd','atr','adx','vol','volMa','bbUp','bbLo','ph','pl'])if(!Array.isArray(I[k])||I[k].length!==n)return false;return true}
function signalAt(I,i,noHtf){
  if(!hasValidIndicators(I,i))return null;const c=I.c[i],hPx=I.h[i],lPx=I.l[i],o=I.cs[i]?.o,atr=I.atr[i],adx=I.adx[i],rs=I.rsi[i],e50=I.ema50[i],e200=I.ema200[i];if(!isNum(c)||!isNum(hPx)||!isNum(lPx)||!isNum(o)||!isNum(atr)||atr<=0||!isNum(adx)||!isNum(rs)||!isNum(e50)||!isNum(e200))return null;
  const R=[],add=(pts,txt)=>R.push({pts,txt});let res=null,sup=null,resN=null,supN=null;for(let k=i-W;k>=Math.max(W,i-300);k--){const near=k>=i-W-60;if(I.ph[k]&&isNum(I.h[k])&&I.h[k]>c){if(res===null||I.h[k]<res)res=I.h[k];if(near&&(resN===null||I.h[k]<resN))resN=I.h[k]}if(I.pl[k]&&isNum(I.l[k])&&I.l[k]<c){if(sup===null||I.l[k]>sup)sup=I.l[k];if(near&&(supN===null||I.l[k]>supN))supN=I.l[k]}}
  const regime=adx>=22?'trend':adx<18?'range':'mixed';let sc=0,strat=regime==='range'?'range':'trend';
  if(regime!=='range'){add(c>e200?20:-20,'Price is '+(c>e200?'above':'below')+' the long-term trend line (EMA200)');add(e50>e200?15:-15,'Medium-term average is '+(e50>e200?'above':'below')+' the long-term one');add(c>e50?10:-10,'Price is '+(c>e50?'above':'below')+' its medium-term average (EMA50)');if(isNum(I.macd[i]))add(I.macd[i]>0?10:-10,'Momentum (MACD) is '+(I.macd[i]>0?'positive':'negative'));if(isNum(I.macd[i])&&isNum(I.macd[i-1]))add(I.macd[i]>I.macd[i-1]?5:-5,'Momentum is '+(I.macd[i]>I.macd[i-1]?'strengthening':'weakening'));add(rs>50?10:-10,'RSI is '+rs.toFixed(0)+' ('+(rs>50?'buyers':'sellers')+' in control)');if(isNum(I.vol[i])&&isNum(I.volMa[i])&&I.volMa[i]>0&&I.vol[i]>I.volMa[i]*1.2)add(c>=o?5:-5,'Unusually high volume on a '+(c>=o?'green':'red')+' candle');sc=R.reduce((a,r)=>a+r.pts,0)/75*100;if(regime==='mixed'){sc*=0.6;add(0,'Trend strength is moderate (ADX '+adx.toFixed(0)+'): signal reduced')}else add(0,'Strong trend (ADX '+adx.toFixed(0)+')');if(rs>75&&sc>0){sc-=15;add(-15,'RSI '+rs.toFixed(0)+' is overheated: pullback risk')}if(rs<25&&sc<0){sc+=15;add(15,'RSI '+rs.toFixed(0)+' is oversold: bounce risk')}}
  else{const prev=I.c[i-1],side=d=>{const x=[],str=d>0?(isNum(I.bbLo[i])&&lPx<=I.bbLo[i]&&rs<38):(isNum(I.bbUp[i])&&hPx>=I.bbUp[i]&&rs>62);if(!str)return{t:0,x};let t=45;x.push([d*45,'Price '+(d>0?'dropped below':'spiked above')+' its normal range (Bollinger band) in a sideways market']);const ex=d>0?rs<30:rs>70;t+=ex?15:8;x.push([d*(ex?15:8),'RSI '+rs.toFixed(0)+' shows '+(d>0?'selling':'buying')+' exhaustion']);if(isNum(prev)&&(d>0?(c>o&&c>prev):(c<o&&c<prev))){t+=15;x.push([d*15,'Reversal candle: price already turning '+(d>0?'up':'down')])}if(isNum(I.vol[i])&&isNum(I.volMa[i])&&I.volMa[i]>0&&I.vol[i]>I.volMa[i]*1.2){t+=10;x.push([d*10,'Volume spike supports the reversal'])}if(d>0?c>e200:c<e200){t+=10;x.push([d*10,'Trade goes with the long-term trend'])}if(d>0?(sup!==null&&c-sup<atr):(res!==null&&res-c<atr)){t+=5;x.push([d*5,'Price is sitting on a '+(d>0?'support':'resistance')+' level'])}return{t,x}};const L=side(1),S=side(-1),pick=L.t>=S.t?[L,1]:[S,-1];sc=pick[0].t*pick[1];pick[0].x.forEach(z=>add(z[0],z[1]));add(0,'Sideways market (ADX '+adx.toFixed(0)+'): looking for bounces at the edges, not trends');if(!sc)add(0,'Price is not at an extreme, so there is no bounce setup')}
  const d0=Math.sign(sc),hd=noHtf?0:htfDirAt(I,i);let aligned=false;if(d0&&hd){if(hd===d0){sc+=d0*12;aligned=true;add(d0*12,'The bigger timeframe agrees with this direction')}else{sc-=d0*20;add(-d0*20,'The bigger timeframe points the other way')}}else if(d0&&!noHtf)add(0,'The bigger timeframe is neutral');sc=Math.max(-100,Math.min(100,sc));const dir=Math.sign(sc)||1;let risk=atr*1.5;const sw=dir>0?supN:resN;if(sw!==null){const d=dir>0?c-(sw-0.2*atr):(sw+0.2*atr)-c;if(d>0)risk=Math.min(2.5*atr,Math.max(atr,d))}const tgt=dir>0?res:sup,room=tgt===null?Infinity:Math.abs(tgt-c)/risk;let blocked=false;if(Math.abs(sc)>=TH){if(room<RR){sc=dir*55;blocked=true;add(-dir*10,'Next '+(dir>0?'resistance':'support')+' is under '+RR+'R away: insufficient room')}else if(room>=RR)add(0,'Clear path: the next '+(dir>0?'resistance':'support')+' is far enough away')}const a=Math.abs(sc),grade=a<TH?null:(a>=80&&aligned?'A':a>=70?'B':'C');return{score:sc,grade,regime,strat,blocked,aligned,reasons:R.map(r=>({ok:r.pts===0?null:r.pts*dir>0,txt:r.txt})),atr,close:c,adx,rsi:rs,risk,res,sup,room};
}
function plan(sig,capital,riskPct){if(!sig||!isNum(sig.score)||sig.score===0||!isNum(sig.close)||sig.close<=0||!isNum(sig.risk)||sig.risk<=0||!isNum(capital)||capital<=0||!isNum(riskPct)||riskPct<=0)return null;const dir=sig.score>0?1:-1,e=sig.close,r=sig.risk,maxLoss=capital*riskPct/100;let size=maxLoss/r;if(!isNum(size)||size<2.2250738585072014e-308)return null;if(size*e>capital)size=capital/e;const notional=size*e,sl=e-dir*r,tp1=e+dir*r,tp2=e+dir*r*RR;if(!isNum(size)||size<2.2250738585072014e-308||!isNum(notional)||notional<2.2250738585072014e-308||!isNum(maxLoss)||maxLoss<=0||!isNum(sl)||!isNum(tp1)||!isNum(tp2))return null;return{dir,entry:e,sl,tp1,tp2,size,notional,maxLoss}}
function stats(tr,riskPct){let eq=1,pk=1,mdd=0;const cv=[1];tr.forEach(t=>{eq*=1+riskPct/100*t.R;cv.push(eq);pk=Math.max(pk,eq);mdd=Math.max(mdd,1-eq/pk)});const w=tr.filter(t=>t.R>0),gw=w.reduce((a,t)=>a+t.R,0),gl=-tr.filter(t=>t.R<=0).reduce((a,t)=>a+t.R,0);return{n:tr.length,win:tr.length?w.length/tr.length:0,pf:gl>0?gw/gl:(gw>0?Infinity:0),exp:tr.length?tr.reduce((a,t)=>a+t.R,0)/tr.length:0,ret:eq-1,mdd,curve:cv}}
function normalizeBacktestOpts(opts){
  const x=opts&&typeof opts==='object'?opts:{};
  return{
    shorts:typeof x.shorts==='boolean'?x.shorts:false,
    riskPct:isNum(x.riskPct)&&x.riskPct>0?x.riskPct:1,
    fee:isNum(x.fee)&&x.fee>=0?x.fee:0.001,
    maxBars:Number.isInteger(x.maxBars)&&x.maxBars>0?x.maxBars:50,
    tp1Split:isNum(x.tp1Split)?Math.max(0,Math.min(1,x.tp1Split)):0.5,
    allowSameBarTp2:typeof x.allowSameBarTp2==='boolean'?x.allowSameBarTp2:false
  };
}
function backtest(I,opts={}){
  const{shorts,riskPct,fee,maxBars,tp1Split,allowSameBarTp2}=normalizeBacktestOpts(opts);
  const n=Array.isArray(I?.cs)?I.cs.length:0,tr=[];let i=210;
  const fillLevel=(dir,px,o,isTarget)=>{if(!isNum(o))return px;if(dir>0)return isTarget?(o>px?o:px):(o<px?o:px);return isTarget?(o<px?o:px):(o>px?o:px)};
  while(i<n-2){
    const s=signalAt(I,i);
    if(s&&s.grade&&s.grade!=='C'&&(shorts||s.score>0)){
      const dir=s.score>0?1:-1,e=I.cs[i+1]?.o,risk=s.risk;
      if(!isNum(e)||e<=0||!isNum(risk)||risk<=0){i++;continue}
      const sl=e-dir*risk,t1=e+dir*risk,t2=e+dir*risk*RR;
      let st=0,exitPx1=null,exitPx2=null,r1=null,r2=null,j=i+1,exitReason='timeout';
      for(;j<n&&j<=i+maxBars;j++){
        const k=I.cs[j];if(!k||!isNum(k.h)||!isNum(k.l)||!isNum(k.c))continue;
        const openPx=isNum(k.o)?k.o:k.c;
        if(st===0){
          // Conservative tie-break: stop before TP1 on overlapping bars.
          if(dir>0?k.l<=sl:k.h>=sl){const px=fillLevel(dir,sl,openPx,false);exitPx1=px;exitPx2=px;r1=dir*(px-e)/risk;r2=r1;exitReason='sl';break}
          if(dir>0?k.h>=t1:k.l<=t1){const px1=fillLevel(dir,t1,openPx,true);st=1;exitPx1=px1;r1=dir*(px1-e)/risk;exitReason='tp1_partial';
            // Same-bar TP1 then TP2 is opt-in; gap opens through TP2 use the favorable open fill.
            if(allowSameBarTp2&&(dir>0?k.h>=t2:k.l<=t2)){const px2=fillLevel(dir,t2,openPx,true);exitPx2=px2;r2=dir*(px2-e)/risk;exitReason='tp2_gap';break}}
        }else{
          // Conservative tie-break: breakeven before TP2 when both are touched.
          const hitBe=dir>0?k.l<=e:k.h>=e,hitTp2=dir>0?k.h>=t2:k.l<=t2;
          if(hitBe){const px=fillLevel(dir,e,openPx,false);exitPx2=px;r2=dir*(px-e)/risk;exitReason='be';break}
          if(hitTp2){const px=fillLevel(dir,t2,openPx,true);exitPx2=px;r2=dir*(px-e)/risk;exitReason='tp2';break}
        }
      }
      if(r1===null){j=Math.min(j,n-1);const px=isNum(I.cs[j]?.c)?I.cs[j].c:e;exitPx1=px;exitPx2=px;const m=dir*(px-e)/risk;r1=m;r2=m;exitReason='timeout'}
      else if(r2===null){j=Math.min(j,n-1);const px=isNum(I.cs[j]?.c)?I.cs[j].c:e;exitPx2=px;r2=dir*(px-e)/risk;exitReason='timeout'}
      const w1=tp1Split,w2=1-tp1Split,grossR=w1*r1+w2*r2;
      const feeR=fee*(w1*(e+exitPx1)+w2*(e+exitPx2))/risk;
      tr.push({R:grossR-feeR,i,strat:s.strat,r1,r2,exitPx1,exitPx2,barsHeld:Math.max(1,j-i),exitReason});
      i=j+1;
    }else i++
  }
  const cut=210+0.6*(n-210);
  return{all:stats(tr,riskPct),oos:stats(tr.filter(t=>t.i>=cut),riskPct),ins:stats(tr.filter(t=>t.i<cut),riskPct),trend:stats(tr.filter(t=>t.strat==='trend'),riskPct),range:stats(tr.filter(t=>t.strat==='range'),riskPct),trades:tr};
}
root.Strat={build,makeHtf,signalAt,plan,backtest,normalizeBacktestOpts,TH,RR};if(typeof module!=='undefined')module.exports=root.Strat;
})(typeof self!=='undefined'?self:globalThis);
