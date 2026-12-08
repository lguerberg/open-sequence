/**
 * The only JavaScript the page needs: one small inline script for the copy buttons. Everything else
 * is HTML and CSS, so the page is complete without the framework runtime (and in previews that strip it).
 */
export const uiBehaviour = `(function(){document.addEventListener('click',function(e){var el=e.target instanceof Element?e.target:null;if(!el)return;var b=el.closest('[data-copy]');if(!b)return;var text=b.getAttribute('data-copy')||'';var st=b.querySelector('[role=status]');var done=function(){b.setAttribute('data-copied','');if(st)st.textContent='Copied';setTimeout(function(){b.removeAttribute('data-copied');if(st)st.textContent=''},1400)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){})}})})();`;

/**
 * Runs first in <body>, before anything paints: turns motion on unless the visitor asked for less.
 * The CSS that hides things for an entrance only applies under this class.
 */
export const motionFlag = `(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window&&document.documentElement.animate)document.documentElement.classList.add('motion')}catch(e){}})();`;

/**
 * The page's motion, in plain JavaScript so it needs no framework runtime.
 *
 * 1. `[data-reveal]` elements arrive once when they scroll into view (`data-delay` in seconds).
 *    They are animated with the Web Animations API, so no attribute changes.
 * 2. `[data-roll]`, the agent in the headline, shows its `[data-roll-item]` children one at a time,
 *    each for the number of milliseconds in `data-roll`, and is kept as wide as the one on show.
 * 3. `[data-seq]`, the hero figure, plays in steps: parts with `data-at` <= step are on, and the
 *    call line with `data-call` == step is shown for its `data-hold` milliseconds. It loops, stops
 *    while it is off screen, and has a pause button, which also holds the headline.
 *
 * If anything throws, the `motion` class comes off and the page is left in its finished state.
 */
export const motionBehaviour = `(function(){
var d=document,root=d.documentElement;
if(!root.classList.contains('motion'))return;
try{
var ease='cubic-bezier(0.16,1,0.3,1)';
var frames={
rule:[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
fade:[{opacity:0},{opacity:1}],
rise:[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}]
};
var seen=new IntersectionObserver(function(entries){entries.forEach(function(e){
if(!e.isIntersecting)return;
seen.unobserve(e.target);
var kind=e.target.getAttribute('data-reveal');
e.target.animate(frames[kind]||frames.rise,{duration:kind==='rule'?1100:900,delay:1000*(+e.target.getAttribute('data-delay')||0),easing:ease,fill:'forwards'});
})},{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('[data-reveal]').forEach(function(el){seen.observe(el)});

var paused=false,plans=[];

d.querySelectorAll('[data-roll]').forEach(function(box){
var items=box.querySelectorAll('[data-roll-item]');
if(items.length<2)return;
var wait=+box.getAttribute('data-roll')||2600,at=0,timer=0,visible=true;
function fit(){box.style.width=items[at].offsetWidth+'px'}
function plan(){clearTimeout(timer);if(visible&&!paused&&!d.hidden)timer=setTimeout(next,wait)}
function next(){
var out=items[at];at=(at+1)%items.length;
out.classList.remove('is-on');out.classList.add('is-out');
setTimeout(function(){out.classList.remove('is-out')},420);
items[at].classList.add('is-on');fit();
plan();
}
items[0].classList.add('is-on');fit();void box.offsetWidth;box.classList.add('is-rolling');
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);
addEventListener('resize',fit);
new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;plan()}).observe(box);
d.addEventListener('visibilitychange',plan);
plans.push(plan);
});

d.querySelectorAll('[data-seq]').forEach(function(box){
var parts=box.querySelectorAll('[data-at]'),calls=box.querySelectorAll('[data-call]'),btn=box.querySelector('[data-seq-toggle]');
var hold=[300];calls.forEach(function(el){hold[+el.getAttribute('data-call')]=+el.getAttribute('data-hold')||2000});
var last=hold.length-1,step=0,timer=0,visible=false;
function show(n){
step=n;
parts.forEach(function(el){el.classList.toggle('is-on',+el.getAttribute('data-at')<=n)});
calls.forEach(function(el){
var on=+el.getAttribute('data-call')===n;
if(!on&&el.classList.contains('is-on')){el.classList.add('is-out');setTimeout(function(){el.classList.remove('is-out')},450)}
el.classList.toggle('is-on',on);
});
}
function plan(){clearTimeout(timer);if(visible&&!paused)timer=setTimeout(next,hold[step])}
function next(){
if(step<last){show(step+1);plan();return}
box.classList.add('is-resetting');
timer=setTimeout(function(){show(0);void box.offsetWidth;box.classList.remove('is-resetting');plan()},450);
}
box.classList.add('is-live');show(0);
new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;plan()},{threshold:0.3}).observe(box);
if(btn)btn.addEventListener('click',function(){
paused=!paused;
btn.setAttribute('aria-pressed',String(paused));
btn.setAttribute('aria-label',paused?'Play the animation':'Pause the animation');
box.classList.toggle('is-paused',paused);
plans.forEach(function(p){p()});
});
plans.push(plan);
});
}catch(e){root.classList.remove('motion')}
})();`;
