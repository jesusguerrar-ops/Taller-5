// RF2 - detalle del personaje (usar var)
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

  function qsParam(name){
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  var $hero = document.getElementById('hero');
  var $origin = document.getElementById('origin');
  var $tfGrid = document.getElementById('transformations');
  var $tfTitle = document.getElementById('tf-title');
  var $status = document.getElementById('status');

  function setStatus(msg){ if($status) $status.textContent = msg || ''; }

  function pill(label, value){
    var d = document.createElement('div'); d.className = 'pill';
    var dt = document.createElement('dt'); dt.textContent = label;
    var dd = document.createElement('dd'); dd.textContent = value != null && value !== '' ? value : '—';
    d.appendChild(dt); d.appendChild(dd); return d;
  }

  function renderHero(data){
    var id = data.id != null ? data.id : data._id;
    var name = data.name || data.character || 'Desconocido';
    var image = data.image || data.img || data.photo || '';
    var ki = data.ki || data.power || '—';
    var maxKi = data.maxKi || data.max_ki || '—';
    var gender = data.gender || data.sex || '';
    var race = data.race || '';
    var affiliation = data.affiliation || data.origin || '';
    var description = data.description || data.bio || '';

    var posterWrap = document.createElement('div'); posterWrap.className = 'poster-wrap';
    var poster = document.createElement('img'); poster.className = 'poster';
    poster.src = image; poster.alt = name; posterWrap.appendChild(poster);

    var info = document.createElement('div'); info.className = 'info';
    var h2 = document.createElement('h2'); h2.textContent = name;
    var crumb = document.createElement('div'); crumb.className = 'crumb';
    var crumbPieces = []; if(race) crumbPieces.push(race); if(gender) crumbPieces.push(gender); if(affiliation) crumbPieces.push(affiliation);
    crumb.textContent = crumbPieces.join(' · ');

    var band = document.createElement('div'); band.className = 'band';
    band.appendChild(pill('BASE KI', ki));
    band.appendChild(pill('MAX KI', maxKi));
    band.appendChild(pill('ID', id));

    var p = document.createElement('p'); p.textContent = description;

    info.appendChild(h2); info.appendChild(crumb); info.appendChild(band); info.appendChild(p);

    $hero.innerHTML=''; $hero.appendChild(posterWrap); $hero.appendChild(info);
  }

  function renderOrigin(data){
    var planet = data.originPlanet || data.origin_planet || data.planet || null;
    if(!planet){ $origin.innerHTML = '<p class="status">Sin información de planeta de origen.</p>'; return; }
    var name = planet.name || 'Desconocido';
    var description = planet.description || planet.summary || '';
    var image = planet.image || planet.img || '';
    var isDestroyed = planet.isDestroyed || planet.destroyed || false;

    var left = document.createElement('div');
    var img = document.createElement('img'); img.className = 'planet-img'; img.src = image; img.alt = name; left.appendChild(img);

    var right = document.createElement('div');
    var h3 = document.createElement('h3'); h3.textContent = name;
    if(isDestroyed){ var badge = document.createElement('span'); badge.className = 'status-badge'; badge.textContent = 'PLANETA DESTRUIDO'; h3.appendChild(badge); }
    var p = document.createElement('p'); p.textContent = description;

    right.appendChild(h3); right.appendChild(p);

    $origin.innerHTML = ''; $origin.appendChild(left); $origin.appendChild(right);
  }

  function renderTransformations(data){
    var list = data.transformations || data.forms || [];
    var name = data.name || 'Personaje';
    $tfTitle.textContent = list.length ? ('Transformaciones de ' + name) : 'Transformaciones';

    $tfGrid.innerHTML = '';
    if(!Array.isArray(list) || list.length === 0){
      $tfGrid.innerHTML = '<p class="status">Este personaje no tiene transformaciones listadas.</p>';
      return;
    }
    for(var i=0;i<list.length;i++){
      var tr = list[i] || {};
      var card = document.createElement('article'); card.className = 'tf-card';
      var img = document.createElement('img'); img.className = 'tf-img'; img.src = tr.image || tr.img || ''; img.alt = tr.name || '';
      var body = document.createElement('div'); body.className = 'tf-body';
      var title = document.createElement('div'); title.className = 'tf-title'; title.textContent = tr.name || ('Forma ' + (i+1));
      var ki = document.createElement('p'); ki.className = 'tf-ki'; ki.textContent = 'Ki: ' + (tr.ki || tr.power || '—');
      body.appendChild(title); body.appendChild(ki);
      card.appendChild(img); card.appendChild(body);
      $tfGrid.appendChild(card);
    }
  }

  function boot(){
  // TODO(Estudiante): Maneja el caso de id inválido mostrando un mensaje y un enlace de regreso.

    var id = qsParam('id');
    if(!id){ setStatus('Falta el parámetro ?id=.'); return; }
    setStatus('Cargando personaje #' + id + '...');
    fetchJson('/characters/' + encodeURIComponent(id))
      .then(function(data){
        renderHero(data);
        renderOrigin(data);
        renderTransformations(data);
        setStatus('');
      })
      .catch(function(err){ console.error(err); setStatus('No fue posible cargar el personaje.'); });
  }

  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
