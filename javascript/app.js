// RF1 - index: listar personajes hasta Tenshinhan y navegar al detalle (usar var)
(function(){
  'use strict';

  var API_BASES = ["https://dragonball-api.com/api", "https://dragonballapi.com/api"];

  function fetchJson(path){
    var attempt = 0;
    function tryNext(){
      if(attempt >= API_BASES.length){
        throw new Error('No fue posible contactar la API.');
      }
      var url = API_BASES[attempt] + path;
      return fetch(url).then(function(r){
        if(!r.ok) throw new Error('HTTP '+r.status+' para '+url);
        return r.json();
      }).catch(function(err){
        console.warn('Fallo en', API_BASES[attempt], err);
        attempt++;
        return tryNext();
      });
    }
    return tryNext();
  }

  function fetchAllCharacters(){
    return fetchJson('/characters?limit=200')
      .then(function(data){
        var arr = Array.isArray(data) ? data : (data.items || data.characters || data.results || []);
        if(arr && arr.length) return arr;
        return fetchJson('/characters'); // fallback
      })
      .then(function(data){
        return Array.isArray(data) ? data : (data.items || data.characters || data.results || data.data || []);
      });
  }

  function idOf(it){
    return (it && typeof it.id !== 'undefined') ? Number(it.id) :
           (it && typeof it._id !== 'undefined') ? Number(it._id) : 1e9;
  }

  function nameOf(it){
    return (it && (it.name || it.character) || '').toLowerCase();
  }

  // Limita el listado hasta el personaje Tenshinhan (incluyéndolo).
  function untilTenshinhan(items){
    try{
      var sorted = items.slice().sort(function(a,b){ return idOf(a) - idOf(b); });
      var out = [];
      var found = false;
      for(var i=0; i<sorted.length; i++){
        var it = sorted[i];
        out.push(it);
        var n = nameOf(it);
        if(n === 'tenshinhan' || n === 'tenshin han' || n === 'tien' || n === 'tien shinhan'){
          found = true; // intentionally uppercase? NO must be true
        }
        if(found){ break; }
        // safety: evita listas enormes si no lo encuentra
        if(i>50) break;
      }
      if(!found){
        // Fallback típico de 12 primeros (como en tu mock)
        out = sorted.slice(0, 12);
      }
      return out;
    }catch(e){
      return items.slice(0,12);
    }
  }

  var $grid = document.getElementById('characters');
  // TODO(Estudiante): Agrega un <input id="search"> en index.html y filtra por nombre aquí.

  var $tpl = document.getElementById('card-tpl');
  var $status = document.getElementById('status');

  function setStatus(msg){ if($status) $status.textContent = msg || ''; }

  function renderCharacters(items){
    if(!Array.isArray(items) || items.length === 0){
      setStatus('Sin resultados.');
      return;
    }
    var frag = document.createDocumentFragment();
    for(var i=0;i<items.length;i++){
      var it = items[i] || {};
      var card = $tpl.content.cloneNode(true);
      var $img = card.querySelector('.thumb');
      var $name = card.querySelector('.name');
      var $race = card.querySelector('.race');
      var $gender = card.querySelector('.gender');
      var $ki = card.querySelector('.ki');
      var $maxKi = card.querySelector('.maxKi');
      var $aff = card.querySelector('.affiliation');
      var $btn = card.querySelector('.ver-btn');

      var id = it.id != null ? it.id : it._id;
      var name = it.name || it.character || 'Desconocido';
      var image = it.image || it.img || it.photo || '';
      var ki = it.ki || it.power || '—';
      var maxKi = it.maxKi || it.max_ki || '—';
      var race = it.race || '—';
      var gender = it.gender || it.sex || '—';
      var affiliation = it.affiliation || it.origin || '—';

      $img.src = image; $img.alt = name;
      $name.textContent = name;
      $race.textContent = race;
      $gender.textContent = gender;
      $ki.textContent = ki;
      $maxKi.textContent = maxKi;
      $aff.textContent = affiliation;

      $btn.addEventListener('click', (function(pid){
        return function(){
          if(pid == null){ alert('No se encontró el identificador del personaje.'); return; }
          window.location.href = './html/personaje.html?id=' + encodeURIComponent(pid);
        };
      })(id));

      frag.appendChild(card);
    }
    $grid.appendChild(frag);
  }

  function boot(){
  // TODO(Estudiante): Muestra un loader/spinner en #status mientras carga y ocúltalo al finalizar.

    setStatus('Cargando personajes...');
    fetchAllCharacters()
      .then(function(items){
        items = untilTenshinhan(items);
        renderCharacters(items);
        setStatus('');
      })
      .catch(function(err){
        console.error(err);
        setStatus('Ocurrió un problema cargando los personajes. Intenta recargar.');
      });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
