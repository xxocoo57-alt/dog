const $ = selector => document.querySelector(selector)
const select = $('select')
const dogs = [
 ['retriever/golden','Golden Retriever','06','Sunny Cooper','Gentle Giant','Gentle companion • Loves afternoon park fetch','Sporting','10–12','Gentle Devoted Joyous','Golden Retrievers enjoy retrieving games and swimming. Their dense double coat needs regular brushing.'],
 ['pembroke','Pembroke Welsh Corgi','15','Barnaby','Little Leader','Loves open fields & warm nap spots','Herding','12–13','Affectionate Alert Smart','These short-legged Welsh herders love having a job. Try short training games, scent puzzles and daily walks.'],
 ['bulldog/french','French Bulldog','21','Milo','Sofa Buddy','Curious couch companion & snore champion','Non-Sporting','10–12','Quiet Loving Easygoing','French Bulldogs are compact companions with distinctive bat ears. They enjoy gentle play and time with their people.'],
 ['australian/shepherd','Australian Shepherd','34','Scout','Trail Buddy','Always ready for a new adventure','Herding','12–15','Bright Eager Loyal','Australian Shepherds are energetic herders that enjoy agility, learning tricks and long outings.'],
 ['shiba','Shiba Inu','43','Mochi','Free Spirit','A curious explorer with a playful streak','Non-Sporting','13–16','Bold Alert Independent','This Japanese breed is known for its curled tail and independent nature. Reward-based games can help keep training interesting.'],
 ['samoyed','Samoyed','54','Snowy','Happy Cloud','Snow lover with a sunny smile','Working','12–14','Social Playful Friendly','Samoyeds are sociable working dogs with thick white coats. They enjoy group activities and need frequent brushing.']
]
const popular = [1,0,2,4,5].map(i=>dogs[i][0])
const profile = key => dogs.find(d=>d[0]===key)
function label(key){
 return profile(key)?.[1] || (['german/shepherd','rough/collie'].includes(key)?key:key.split('/').reverse().join('/')).replaceAll('/',' ').replace(/\b\w/g,c=>c.toUpperCase())
}
async function api(path){
 const response=await fetch('https://dog.ceo/api/'+path,{signal:AbortSignal.timeout(10000)})
 const data=await response.json()
 if(data.status!=='success') throw Error('Unavailable')
 return data.message
}
function options(list){
 const current=select.value
 const keys=Object.entries(list).flatMap(([key,subs])=>subs.length?subs.map(s=>key+'/'+s):[key])
 select.replaceChildren(...keys.sort((a,b)=>label(a).localeCompare(label(b))).map(k=>new Option(label(k),k)))
 select.value=current||'pembroke'
}
options(savedBreeds)
api('breeds/list/all').then(options).catch(()=>{})
function modal(html){
 $('#detail').innerHTML=html
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog')) e.target.close()}
function zoom(img){
 modal(`<img src="${img.src}" alt="${img.alt}"><h3 class="p-5">${img.alt}</h3>`)
}
const local=id=>'assets/'+id+'.jpg'
let hero=0
function discover(){
 const [,breed,id,name,trait,bio,group,life]=dogs[hero]
 $('#cover').src=local(id)
 $('#cover').alt=breed
 for(const [key,value] of Object.entries({breed,name,trait,bio,group:'✪ '+group+' Group',life:'◷ '+life+' Years'})) $('#'+key).textContent=value
 $('#stats').innerHTML=[['Friendliness','10 / 10',100,'☺'],['Energy Level',hero===2?'Calm':'Vibrant',hero===2?45:80,'ϟ'],['Mood Boost','Instant',100,'☼']].map(([k,v,n,icon])=>`<div><span class="float-right text-amber-500">${icon}</span>${k}<strong>${v}</strong><i style="--value:${n}%"></i></div>`).join('')
}
discover()
$('#shuffle').onclick=()=>{hero=(hero+1)%dogs.length;discover()}
$('#expand').onclick=()=>zoom($('#cover'))
function photo(url,key,badge=false){
 const button=document.createElement('button')
 button.className='photo'
 const img=new Image()
 img.alt=label(key)
 img.src=url
 button.append(img)
 if(badge){
  const tag=document.createElement('b')
  tag.textContent=img.alt
  button.append(tag)
 }
 button.onclick=()=>zoom(img)
 return button
}
function card(key,url,i){
 const d=profile(key)
 const node=document.createElement('article')
 const intro=['Loves open fields & warm nap spots','Curious couch companion & snore champion','Radiant park sprinter & swimming enthusiast']
 const traits=(d?.[8]||'Happy Curious Friendly').split(' ')
 node.innerHTML=`<div class="flex justify-between items-center mt-4"><h3>${['Barnaby','Milo','Archie'][i]}</h3><span>${[2,1.5,3][i]} Years Old</span></div><p>${intro[i]}</p>${traits.map(t=>'<em>'+t+'</em>').join('')}`
 node.prepend(photo(url,key,true))
 return node
}
function defaults(){
 $('#cards').replaceChildren(...[1,2,0].map((j,i)=>card(dogs[j][0],local(dogs[j][2]),i)))
}
async function images(path){
 const urls=await api(path)
 const loaded=await Promise.allSettled(urls.map(async url=>{
  const img=new Image()
  img.src=url
  await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(reject,12000))])
  return url
 }))
 const valid=loaded.filter(r=>r.status==='fulfilled').map(r=>r.value)
 if(!valid.length) throw Error()
 return valid
}
let request=0
async function show(key){
 const id=++request
 const breed=key||'pembroke'
 select.value=breed
 const d=profile(breed)
 $('#title').textContent=label(breed)
 $('#desc').textContent=d?d[8].split(' ').join(' • ')+' • '+d[6]+' Group':'Explore photos of this breed'
 $('#guide').textContent=d?'Read Breed Guide':'More Photos'
 $('#guide').onclick=()=>d?modal(`<div class="p-10 max-w-lg"><h3>${d[1]}</h3><p class="my-4">${d[9]}</p>${d[6]} Group · ${d[7]} Years</div>`):show(breed)
 $('#filters').replaceChildren(...['',...popular].map(k=>{
  const button=document.createElement('button')
  button.textContent=k?label(k):'All Breeds'
  button.classList.toggle('active',key===k)
  button.onclick=()=>show(k)
  return button
 }))
 $('#status').textContent=''
 if(!key) return defaults()
 $('#cards').replaceChildren()
 $('#status').textContent='Finding pups…'
 try{
  const urls=await images('breed/'+key+'/images/random/3')
  if(id!==request)return
  $('#status').textContent=''
  $('#cards').replaceChildren(...urls.map((url,i)=>card(key,url,i)))
 }catch{
  if(id!==request)return
  $('#status').textContent=d?'Offline · Showing saved photo':'Photos unavailable. Try Show Dogs again.'
  if(d) $('#cards').append(card(key,local(d[2]),0))
 }
}
$('form').onsubmit=e=>{e.preventDefault();show(select.value)}
show('')
for(const i of [1,2,0,3]) $('#photos').append(photo(local(dogs[i][2]),dogs[i][0]))
$('#more').onclick=async function(){
 this.disabled=true
 this.textContent='Loading…'
 $('#notice').textContent=''
 try{
  for(const url of await images('breeds/image/random/4')){
   const key=url.split('/breeds/')[1].split('/')[0].replace('-','/')
   $('#photos').append(photo(url,key))
  }
 }catch{
  $('#notice').textContent='Could not load photos. Please try again.'
 }finally{
  this.disabled=false
  this.textContent='Show More Pups ↻'
 }
}
$('#theme').onclick=function(){
 const light=document.body.classList.toggle('light')
 this.textContent=light?'☀':'☾'
 this.setAttribute('aria-label',light?'Toggle dark mode':'Toggle light mode')
}
function navigation(){
 const links=[...document.querySelectorAll('nav a')]
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.42).pop()||links[0]
 links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',navigation)
navigation()
