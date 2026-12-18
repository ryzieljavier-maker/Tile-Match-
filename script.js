(function(){
  var SHAPES=[
    ['Circle','<circle cx="24" cy="24" r="18" stroke="none"/>'],
    ['Square','<rect x="7" y="7" width="34" height="34" rx="3" stroke="none"/>'],
    ['Triangle','<path d="M24 6 43 41H5Z" stroke="none"/>'],
    ['Diamond','<path d="M24 3 45 24 24 45 3 24Z" stroke="none"/>'],
    ['Star','<path d="M24 3l5.6 14.3 15.4.9-11.9 9.8 3.9 14.9L24 34.2 10.9 42.9l3.9-14.9L2.9 18.2l15.4-.9Z" stroke="none"/>'],
    ['Plus','<path d="M18 4h12v14h14v12H30v14H18V30H4V18h14Z" stroke="none"/>'],
    ['Ring','<circle cx="24" cy="24" r="15" fill="none" stroke-width="8"/>'],
    ['Half moon','<path d="M6 30a18 18 0 0 1 36 0Z" stroke="none"/>'],
    ['Cross','<path d="M9 9 39 39M39 9 9 39" fill="none" stroke-width="8" stroke-linecap="round"/>'],
    ['Hexagon','<path d="M24 4l17.3 10v20L24 44 6.7 34V14Z" stroke="none"/>'],
    ['Flower','<g stroke="none"><circle cx="24" cy="12" r="9"/><circle cx="24" cy="36" r="9"/><circle cx="12" cy="24" r="9"/><circle cx="36" cy="24" r="9"/></g>'],
    ['Zigzag','<path d="M5 33 15 15l9 18 9-18 10 18" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'],
    ['Bars','<g stroke="none"><rect x="5" y="8" width="8" height="32" rx="2"/><rect x="20" y="8" width="8" height="32" rx="2"/><rect x="35" y="8" width="8" height="32" rx="2"/></g>'],
    ['Quarter','<path d="M6 42V6a36 36 0 0 1 36 36Z" stroke="none"/>'],
    ['Chevrons','<path d="M7 11l17 13L7 37M25 11l17 13-17 13" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'],
    ['Nested squares','<g fill="none" stroke-width="5"><rect x="6" y="6" width="36" height="36"/><rect x="16" y="16" width="16" height="16"/></g>'],
    ['Teardrop','<path d="M24 4C36 18 40 25 40 31a16 16 0 0 1-32 0c0-6 4-13 16-27Z" stroke="none"/>'],
    ['Bowtie','<path d="M4 10 24 24 4 38ZM44 10 24 24 44 38Z" stroke="none"/>']
  ];
  var COLORS=['var(--teal)','var(--coral)','var(--mustard)','var(--navy)'];
  var LEVELS={easy:{cols:4,pairs:6,gap:8},medium:{cols:4,pairs:8,gap:8},hard:{cols:6,pairs:18,gap:6}};

  var $=function(i){return document.getElementById(i)};
  var board=$('board'),elMoves=$('moves'),elTime=$('time'),elPairs=$('pairs'),elBest=$('best'),win=$('win');
  var level='medium',first=null,second=null,locked=false,moves=0,found=0,total=0,secs=0,timer=null,started=false;

  function store(get,key,val){
    try{ if(get) return localStorage.getItem(key); localStorage.setItem(key,val); }catch(e){}
    return null;
  }
  function fmt(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function best(){var v=store(true,'tilematch-best-'+level);return v?parseInt(v,10):null}
  function showBest(){var b=best();elBest.textContent=b===null||isNaN(b)?'–':String(b)}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
  function stop(){if(timer){clearInterval(timer);timer=null}}

  function updateStats(){
    elMoves.textContent=moves;
    elTime.textContent=fmt(secs);
    elPairs.textContent=found+'/'+total;
  }

  function newGame(){
    stop();
    var L=LEVELS[level];
    total=L.pairs;moves=0;found=0;secs=0;started=false;first=second=null;locked=false;
    win.classList.remove('show');
    board.style.setProperty('--cols',L.cols);
    board.style.setProperty('--gap',L.gap+'px');
    var picks=shuffle(SHAPES.map(function(s,i){return i})).slice(0,total);
    var deck=[];
    picks.forEach(function(idx,n){
      var color=COLORS[(n+Math.floor(n/4))%4];
      deck.push({id:idx,color:color});deck.push({id:idx,color:color});
    });
    shuffle(deck);
    board.innerHTML='';
    deck.forEach(function(c,n){
      var b=document.createElement('button');
      b.type='button';b.className='card';b.dataset.id=c.id;
      b.setAttribute('aria-label','Tile '+(n+1)+', face down');
      b.innerHTML='<span class="inner"><span class="back"></span><span class="face" style="--c:'+c.color+'"><svg viewBox="0 0 48 48" aria-hidden="true">'+SHAPES[c.id][1]+'</svg></span></span>';
      b.addEventListener('click',function(){flip(b,n)});
      board.appendChild(b);
    });
    updateStats();showBest();
  }

  function label(b,up){
    var n=Array.prototype.indexOf.call(board.children,b)+1;
    b.setAttribute('aria-label','Tile '+n+', '+(up?SHAPES[b.dataset.id][0]:'face down'));
  }

  function flip(b){
    if(locked||b.classList.contains('up')||b.classList.contains('done'))return;
    if(!started){started=true;timer=setInterval(function(){secs++;elTime.textContent=fmt(secs)},1000)}
    b.classList.add('up');label(b,true);
    if(!first){first=b;return}
    second=b;moves++;updateStats();
    if(first.dataset.id===second.dataset.id){
      first.classList.add('done');second.classList.add('done');
      first.classList.remove('up');second.classList.remove('up');
      label(first,true);label(second,true);
      first=second=null;found++;updateStats();
      if(found===total)finish();
    }else{
      locked=true;
      setTimeout(function(){
        first.classList.remove('up');second.classList.remove('up');
        label(first,false);label(second,false);
        first=second=null;locked=false;
      },850);
    }
  }

  function finish(){
    stop();
    var prev=best(),record=prev===null||isNaN(prev)||moves<prev;
    if(record)store(false,'tilematch-best-'+level,String(moves));
    showBest();
    $('winTitle').textContent=record?'New best!':'Board cleared!';
    $('winText').textContent=moves+' moves in '+fmt(secs)+'.'+(record?'':' Your best here is '+prev+' moves.');
    win.classList.add('show');
    win.scrollIntoView({block:'nearest',behavior:'smooth'});
  }

  document.querySelectorAll('[data-level]').forEach(function(b){
    b.addEventListener('click',function(){
      level=b.dataset.level;
      document.querySelectorAll('[data-level]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
      newGame();
    });
  });
  $('restart').addEventListener('click',newGame);
  $('again').addEventListener('click',newGame);
  newGame();
})();
