// Interactive examples of the case studies. The figures come from the notebooks.
(function () {
  var es = document.documentElement.lang === 'es';
  function t(a, b) { return es ? b : a; }
  function $(id) { return document.getElementById(id); }
  function n(v, d) { return v.toLocaleString(es ? 'es-CO' : 'en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function pc(v, d) { return n(v, d) + (es ? '\u00a0%' : '%'); }
  function seg(id, fn) {
    var bs = $(id).querySelectorAll('button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        fn(b.dataset.v);
      });
    });
    fn(bs[0].dataset.v);
  }

  // Home: one container whose content changes with the tabs
  if ($('tabs')) (function () {
    var bar = document.querySelector('.tabbar'), bs = [].slice.call(bar.querySelectorAll('[role=tab]'));
    var ids = bs.map(function (b) { return b.dataset.t; });
    document.documentElement.classList.add('tabs-on'); bar.hidden = false;
    function show(id, scroll) {
      if (ids.indexOf(id) < 0) return false;
      bs.forEach(function (b) {
        var on = b.dataset.t === id;
        b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.dataset.t).hidden = !on;
        if (on && (b.offsetLeft < bar.scrollLeft || b.offsetLeft + b.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = b.offsetLeft - 8;
      });
      if (scroll) $('tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }
    function go(id, scroll) { if (show(id, scroll)) history.replaceState(null, '', '#' + id); }
    bs.forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.t, false); }); });
    bar.addEventListener('keydown', function (e) {
      var i = bs.indexOf(document.activeElement), k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !k) return;
      var nb = bs[(i + k + bs.length) % bs.length]; go(nb.dataset.t, false); nb.focus(); e.preventDefault();
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && ids.indexOf(a.getAttribute('href').slice(1)) >= 0) { e.preventDefault(); go(a.getAttribute('href').slice(1), true); }
    });
    window.addEventListener('hashchange', function () { show(location.hash.slice(1), true); });
    var h = location.hash.slice(1);
    if (!show(h, false)) show('projects', false); else setTimeout(function () { $('tabs').scrollIntoView({ block: 'start' }); }, 0);
  })();

  // Home: contact card (copy the address, write an email in two steps)
  if ($('cform')) (function () {
    var mail = '2paula.paez1@gmail.com', cp = $('copy-mail'), f = $('cform');
    if (navigator.clipboard) {
      cp.hidden = false;
      cp.addEventListener('click', function () {
        navigator.clipboard.writeText(mail).then(function () {
          cp.textContent = t('Copied', 'Copiado'); cp.classList.add('ok'); $('copy-msg').textContent = t('Address copied.', 'Correo copiado.');
          setTimeout(function () { cp.textContent = t('Copy', 'Copiar'); cp.classList.remove('ok'); $('copy-msg').textContent = ''; }, 2000);
        });
      });
    }
    f.hidden = false;
    var subj = {
      job: t('Junior data role – Paula Paez', 'Cargo junior de datos – Paula Paez'),
      intern: t('Internship – Paula Paez', 'Práctica profesional – Paula Paez'),
      project: t('Data project – Paula Paez', 'Proyecto de datos – Paula Paez'),
      other: t('Hello, Paula', 'Hola, Paula')
    };
    var first = {
      job: t('I saw your portfolio and would like to talk about a junior data role.', 'Vi tu portafolio y me gustaría hablar contigo sobre un cargo junior de datos.'),
      intern: t('I saw your portfolio and would like to talk about an internship.', 'Vi tu portafolio y me gustaría hablar contigo sobre una práctica profesional.'),
      project: t('I saw your portfolio and would like to talk about a project.', 'Vi tu portafolio y me gustaría hablar contigo sobre un proyecto.'),
      other: t('I saw your portfolio and wanted to get in touch.', 'Vi tu portafolio y quería ponerme en contacto contigo.')
    };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var k = f.querySelector('input[name=why]:checked').value, who = $('cwho').value.trim();
      var body = t('Hi Paula,', 'Hola, Paula:') + '\n\n' + first[k] + '\n\n' + (who ? who : '');
      location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subj[k]) + '&body=' + encodeURIComponent(body);
    });
  })();

  // Home: filter projects by tool or language
  if ($('pfilter')) (function () {
    var sel = $('pf-sel'), arts = [].slice.call(document.querySelectorAll('article.project'));
    $('pfilter').hidden = false;
    function run() {
      var v = sel.value, k = 0;
      arts.forEach(function (a) { var on = v === 'all' || a.dataset.tags.split('|').indexOf(v) >= 0; a.hidden = !on; if (on) k++; });
      $('pf-msg').textContent = v === 'all' ? '' : t(k === 1 ? '1 project uses ' + v + '.' : k + ' projects use ' + v + '.', k === 1 ? '1 proyecto usa ' + v + '.' : k + ' proyectos usan ' + v + '.');
    }
    sel.addEventListener('change', run); run();
  })();

  // License plates: vote between three readings
  if ($('vote')) (function () {
    var ok = 'ABC128', bad = '48GIZB', st = [0, 1, 2].map(function () { return [0, 0, 0, 0, 0, 0]; });
    st[0][5] = 1; st[1][1] = 1;
    var box = $('vote'), rows = [], i, j;
    for (i = 0; i < 4; i++) {
      var r = document.createElement('div'); r.className = 'vrow';
      var l = document.createElement('span'); l.textContent = i < 3 ? t('Filter ', 'Filtro ') + (i + 1) : t('Vote', 'Voto'); r.appendChild(l);
      rows[i] = [];
      for (j = 0; j < 6; j++) {
        var c = document.createElement(i < 3 ? 'button' : 'b');
        if (i < 3) { c.type = 'button'; (function (a, b) { c.addEventListener('click', function () { st[a][b] = 1 - st[a][b]; draw(); }); })(i, j); }
        r.appendChild(c); rows[i][j] = c;
      }
      box.appendChild(r);
    }
    function draw() {
      var wrong = 0, errs = 0;
      for (var j = 0; j < 6; j++) {
        var s = 0;
        for (var i = 0; i < 3; i++) {
          s += st[i][j]; var ch = st[i][j] ? bad[j] : ok[j];
          rows[i][j].textContent = ch; rows[i][j].className = st[i][j] ? 'bad' : '';
          rows[i][j].setAttribute('aria-label', t('Filter ', 'Filtro ') + (i + 1) + ': ' + ch);
        }
        errs += s; rows[3][j].textContent = s > 1 ? bad[j] : ok[j]; rows[3][j].className = s > 1 ? 'bad' : ''; if (s > 1) wrong++;
      }
      $('vote-msg').textContent = wrong
        ? t('Two filters made the same mistake, so the vote is wrong too. Voting only helps when the errors are different.', 'Dos filtros cometieron el mismo error, así que el voto también falla. Votar solo ayuda cuando los errores son distintos.')
        : errs ? t('There are ' + errs + ' wrong characters in the readings, and the vote is still right.', 'Caracteres mal leídos: ' + errs + '. Aun así, el voto acierta.')
               : t('All the filters agree.', 'Todos los filtros coinciden.');
    }
    draw();
  })();

  // Traffic: three ways to split the data
  if ($('split')) (function () {
    var test = [3, 9, 14, 17, 22, 26, 33, 38, 41, 47, 52, 58], N = 60, c = $('cells');
    for (var i = 0; i < N; i++) c.appendChild(document.createElement('i'));
    var D = {
      a: [360, t('The exam mixes hours from the whole period. Those outlined in red have an exact copy among the hours studied, so the error looks smaller than it is.', 'El examen mezcla horas de todo el periodo. Las de borde rojo tienen una copia exacta entre las horas estudiadas, así que el error parece menor de lo que es.')],
      b: [368, t('No more copies, but each exam hour still has its neighbors among the hours studied. The traffic at 8 am reveals a lot about the traffic at 9.', 'Ya no hay copias, pero cada hora del examen todavía tiene a sus vecinas entre las estudiadas. El tráfico de las 8 dice mucho sobre el de las 9.')],
      c: [395, t('The model studies the past and is examined on the future, as in real life. The error is 10% higher than in the first option, and it is the one to believe.', 'El modelo estudia el pasado y se examina con el futuro, como en la vida real. El error es un 10 % mayor que en la primera opción, y es el que hay que creer.')]
    };
    seg('split', function (v) {
      [].forEach.call(c.children, function (e, i) {
        var k = v === 'c' ? i >= 48 : test.indexOf(i) >= 0;
        e.className = !k ? '' : v === 'a' && test.indexOf(i) % 4 === 0 ? 'x' : 't';
      });
      $('split-v').textContent = t('Error: ', 'Error: ') + D[v][0] + t(' vehicles per hour', ' vehículos por hora');
      $('split-msg').textContent = D[v][1];
    });
  })();

  // Bikes: effects estimated by the SARIMAX model
  if ($('temp')) (function () {
    var sky = 0, wd = 0;
    function f(c) { var x = c / 41; return 4.06 * x - 3.16 * x * x; }
    function draw() {
      var c = +$('temp').value, r = 100 * Math.exp(f(c) - f(20) + sky + wd), d = Math.round(r) - 100;
      $('temp-o').textContent = c + ' °C';
      $('bike-v').textContent = d === 0 ? t('The same as the reference day', 'Igual que el día de referencia') : (d > 0 ? '+' : '−') + pc(Math.abs(d)) + t(' rentals', ' alquileres');
      $('bike-b').style.width = Math.min(100, r / 1.3) + '%';
      $('bike-msg').textContent = sky < -0.5 ? t('Rain alone cuts rentals by about half, whatever the temperature.', 'La lluvia por sí sola reduce los alquileres a cerca de la mitad, sin importar la temperatura.')
        : c > 28 ? t('Too hot: above about 26 °C, demand falls again.', 'Demasiado calor: por encima de unos 26 °C, la demanda vuelve a bajar.')
        : c >= 24 ? t('This is the best temperature for riding, according to the model.', 'Esta es la mejor temperatura para montar, según el modelo.')
        : c < 10 ? t('Cold keeps riders at home: from 10 to 20 °C demand grows by 53%.', 'El frío deja a la gente en casa: de 10 a 20 °C la demanda crece un 53 %.')
        : t('Each extra degree helps, but less and less as it approaches 26 °C.', 'Cada grado más ayuda, pero cada vez menos al acercarse a los 26 °C.');
    }
    $('temp').addEventListener('input', draw);
    seg('sky', function (v) { sky = +v; draw(); });
    seg('wd', function (v) { wd = +v; draw(); });
  })();

  // Parts: effect of preparing the images
  if ($('prep')) (function () {
    var D = {
      a: [93.1, 'original', t('The network receives the colors in the wrong scale, and the part takes up very little of the image.', 'La red recibe los colores en una escala equivocada y la pieza ocupa muy poco de la imagen.')],
      b: [94.5, 'original', t('The image looks the same to us, but now the numbers are in the scale the network knows. That adds 1.4 points.', 'Para nosotros la imagen se ve igual, pero ahora los números están en la escala que la red conoce. Eso suma 1,4 puntos.')],
      c: [97.3, 'cropped', t('Now the part fills the image. Cropping adds another 2.8 points, with an image 3 times smaller.', 'Ahora la pieza llena la imagen. Recortar suma otros 2,8 puntos, con una imagen 3 veces más pequeña.')]
    };
    seg('prep', function (v) {
      $('prep-v').textContent = pc(D[v][0], 1) + t(' correct', ' de acierto');
      $('prep-img').src = 'images/parts-' + D[v][1] + '.png';
      $('prep-msg').textContent = D[v][2];
    });
  })();

  // Accidents: reviewing the records with the highest risk
  if ($('top')) (function () {
    var D = { 10: [22, 35], 20: [37, 52], 30: [48, 61] }, b = $('dots');
    for (var i = 0; i < 100; i++) b.appendChild(document.createElement('i'));
    seg('top', function (v) {
      [].forEach.call(b.children, function (e, i) { e.className = i < D[v][0] ? 'on' : ''; });
      $('top-msg').textContent = t('You find ' + D[v][0] + '% of the serious or fatal cases, and ' + D[v][1] + '% of the fatal ones alone. Reviewing at random, you would find about ' + v + '%.',
        'Encuentras el ' + D[v][0] + ' % de los casos graves o fatales, y el ' + D[v][1] + ' % si cuentas solo los fatales. Revisando al azar encontrarías cerca del ' + v + ' %.');
    });
  })();

  // Advertising: predicted sales
  if ($('tv')) (function () {
    function y(a, r) { return 1.6594 + 0.9468 * Math.sqrt(a) + 0.0557 * r + 0.000395 * a * r; }
    function draw() {
      var a = +$('tv').value, r = +$('radio').value, v = y(a, r), tot = a + r;
      var more = 1000 * (0.0557 + 0.000395 * a), tvm = 1000 * (y(a + 1, r) - y(a, r));
      $('tv-o').textContent = t('$' + n(a) + ' thousand', n(a) + ' mil USD'); $('radio-o').textContent = t('$' + n(r) + ' thousand', n(r) + ' mil USD');
      $('ads-v').textContent = t(n(v, 1) + ' thousand units', n(v, 1) + ' mil unidades');
      $('ads-b').style.width = Math.min(100, v / 27 * 100) + '%';
      $('ads-msg').textContent = t('You are spending ' + n(tot) + ' thousand dollars on TV and radio. Here, one more thousand on radio is associated with ' + n(more) + ' more units, and on TV with ' + n(tvm) + '.',
        'Estás invirtiendo ' + n(tot) + ' mil dólares en TV y radio. Aquí, mil dólares más en radio se asocian con ' + n(more) + ' unidades más, y en TV con ' + n(tvm) + '.');
    }
    $('tv').addEventListener('input', draw); $('radio').addEventListener('input', draw);
    $('ads-best').addEventListener('click', function () { $('tv').value = 157; $('radio').value = 50; draw(); });
    draw();
  })();

  // Joryan: the same page on three screens
  if ($('dev')) (function () {
    var D = {
      desktop: [1280, 1270, '100%', t('There is room for two columns: photo on the left, price and button on the right. Three related products fit in a row.', 'Hay espacio para dos columnas: la foto a la izquierda, el precio y el botón a la derecha. Caben tres productos relacionados por fila.')],
      tablet: [820, 1500, '30rem', t('The category menu disappears and the price moves below the photo. The related products go two by two.', 'El menú de categorías desaparece y el precio pasa debajo de la foto. Los productos relacionados van de dos en dos.')],
      phone: [390, 1500, '18rem', t('Everything goes in a single column, in the order in which people decide: photo, name, price and button.', 'Todo va en una sola columna, en el orden en que se decide una compra: foto, nombre, precio y botón.')]
    };
    var m = $('dev-img');
    seg('dev', function (v) {
      m.src = m.dataset.base + 'joryan-' + v + '.jpg'; m.width = D[v][0]; m.height = D[v][1]; m.style.maxWidth = D[v][2]; $('dev-msg').textContent = D[v][3];
    });
  })();

  // CIFAR-10: one change at a time
  if ($('step')) (function () {
    var D = [
      [91.7, 55.5, t('Original network', 'Red original'), t('A gap of 36 points: it memorizes what it studies.', 'Una brecha de 36 puntos: memoriza lo que estudia.')],
      [97.6, 79.5, t('Blocks that summarize the image', 'Bloques que resumen la imagen'), t('The network now builds from edges to textures to shapes (convolutional blocks with pooling). It is the largest improvement: 24 points.', 'La red ahora pasa de bordes a texturas y a formas (bloques convolucionales con pooling). Es la mejora más grande: 24 puntos.')],
      [84.9, 71.9, t('Batch normalization', 'Normalización por lotes'), t('It got worse. On its own, this technique made the network memorize even faster. Not every well-known trick helps in every case.', 'Empeoró. Por sí sola, esta técnica hizo que la red memorizara aún más rápido. No todo truco conocido ayuda en todos los casos.')],
      [84.0, 81.3, t('Varied versions of each image', 'Versiones variadas de cada imagen'), t('Flipping and shifting the images (data augmentation) makes memorizing them much harder. The gap falls to about 3 points.', 'Voltear y desplazar las imágenes (aumento de datos) hace mucho más difícil memorizarlas. La brecha baja a unos 3 puntos.')],
      [83.4, 81.8, t('Dropout and weight decay', 'Dropout y weight decay'), t('They stop the network from depending on a few connections. The gain is small, within what can vary by chance.', 'Evitan que la red dependa de unas pocas conexiones. La mejora es pequeña, dentro de lo que puede variar por azar.')],
      [88.1, 86.1, t('Learning fast, then slowly', 'Aprender rápido y luego despacio'), t('Large steps at the start and small ones at the end (learning rate schedule). The network is the same, it just learns better.', 'Pasos grandes al principio y pequeños al final (programación de la tasa de aprendizaje). La red es la misma, solo aprende mejor.')],
      [93.9, 89.7, t('More time to study', 'Más tiempo para estudiar'), t('40 rounds instead of 15. Now that it no longer memorizes so much, studying longer does help.', '40 rondas en vez de 15. Ahora que ya no memoriza tanto, estudiar más sí ayuda.')]
    ];
    function draw() {
      var i = +$('step').value, d = D[i];
      $('step-o').textContent = (i + 1) + ' / ' + D.length; $('step-t').textContent = d[2];
      $('tr').style.width = d[0] + '%'; $('va').style.width = d[1] + '%';
      $('tr-v').textContent = pc(d[0], 1); $('va-v').textContent = pc(d[1], 1); $('step-msg').textContent = d[3];
    }
    $('step').addEventListener('input', draw); draw();
  })();
})();
