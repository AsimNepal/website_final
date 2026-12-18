'use strict';
const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#navigation');
toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
const header=document.querySelector('.site-header'),progress=document.querySelector('.reading-progress'),links=[...nav.querySelectorAll('a[href^="#"]')],sections=[...document.querySelectorAll('main section[id]')];
function updateScroll(){
 const available=document.documentElement.scrollHeight-innerHeight;
 progress.style.width=(available>0?100*scrollY/available:0)+'%';
 header.classList.toggle('scrolled',scrollY>12);
 let active=sections[0];
 for(const s of sections)if(s.getBoundingClientRect().top<=innerHeight*.34)active=s;
 if(available-scrollY<3)active=sections.at(-1);
 links.forEach(a=>{const state=a.hash==='#'+active.id;a.classList.toggle('active',state);if(state)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;updateScroll()})}},{passive:true});addEventListener('resize',updateScroll);updateScroll();
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.documentElement.classList.add('js-motion');
 const elems=document.querySelectorAll('.section-heading,.education-grid,.feature,.timeline article,.project-card,.activity,.recognition-grid article');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.05});
 elems.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');observer.observe(el)}});
}
document.querySelector('#year').textContent=new Date().getFullYear();

// Lanczos approximation for Gamma, accurate on the positive domain used here.
function gamma(z){
 const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.5073432786869,-0.1385710952657201,9.984369578019572e-6,1.5056327351493116e-7];
 if(z<.5)return Math.PI/(Math.sin(Math.PI*z)*gamma(1-z));
 z-=1;let x=.9999999999998099;for(let i=0;i<p.length;i++)x+=p[i]/(z+i+1);
 const t=z+p.length-.5;return Math.sqrt(2*Math.PI)*Math.pow(t,z+.5)*Math.exp(-t)*x;
}
const integral=n=>gamma(1+1/n);
const canvas=document.querySelector('#integral-chart'),slider=document.querySelector('#exponent'),nOut=document.querySelector('#exponent-value'),iOut=document.querySelector('#integral-value');
const ctx=canvas.getContext('2d');
function draw(){
 const n=Number(slider.value);nOut.textContent=n.toFixed(2);iOut.textContent=integral(n).toFixed(6);
 if(!ctx)return;
 const rect=canvas.getBoundingClientRect(),w=Math.max(230,rect.width),h=rect.height||210,ratio=Math.min(devicePixelRatio||1,3);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
 const left=43,right=w-14,top=18,bottom=h-34,x=v=>left+(v-1)/5*(right-left),y=v=>bottom-(v-.88)/.125*(bottom-top);
 ctx.clearRect(0,0,w,h);ctx.font='10px Arial';ctx.textBaseline='middle';ctx.lineWidth=1;
 for(const v of [.88,.92,.96,1.00]){const yy=y(v);ctx.strokeStyle='#ffffff22';ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();ctx.fillStyle='#cbd7e4';ctx.textAlign='right';ctx.fillText(v.toFixed(2),left-6,yy)}
 for(let v=1;v<=6;v++){const xx=x(v);ctx.fillStyle='#cbd7e4';ctx.textAlign='center';ctx.fillText(String(v),xx,bottom+12)}
 ctx.fillStyle='#d9e3ed';ctx.textAlign='left';ctx.fillText('I(n)',2,7);ctx.textAlign='right';ctx.fillText('Exponent n',right,h-4);
 ctx.strokeStyle='#d9e3ed66';ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
 ctx.strokeStyle='#f2e4d4';ctx.lineWidth=2.2;ctx.beginPath();for(let i=0;i<=240;i++){const v=1+5*i/240;const xx=x(v),yy=y(integral(v));if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.stroke();
 function dot(v,color,r){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(v),y(integral(v)),r,0,Math.PI*2);ctx.fill()}
 dot(2,'#a7d2e9',4.6);dot(2.16623,'#f0ae91',4.6);
 const xx=x(n),yy=y(integral(n));ctx.setLineDash([3,4]);ctx.strokeStyle='#f0ae917c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,top);ctx.lineTo(xx,bottom);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#fff8ee';ctx.lineWidth=2;ctx.beginPath();ctx.arc(xx,yy,6.7,0,Math.PI*2);ctx.stroke();
 canvas.setAttribute('aria-label','Generalized Gaussian integral analytically plotted for n from 1 to 6. Minimum near n=2.16623. Selected n='+n.toFixed(2)+', I(n)='+integral(n).toFixed(6)+'.');
}
slider.addEventListener('input',draw);
if('ResizeObserver'in window)new ResizeObserver(draw).observe(canvas);else addEventListener('resize',draw);draw();
