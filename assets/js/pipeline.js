(function () {
    var box = document.getElementById('pipeline-viz');
    if (!box || !box.dataset.src) return;
    fetch(box.dataset.src).then(function (r) {
        return r.json();
    }).then(function (data) {
        var info = document.createElement('div');
        info.className = 'viz-info';
        info.textContent = 'Кликни по job\u2019у, чтобы увидеть команду и длительность.';
        data.stages.forEach(function (st) {
            var col = document.createElement('div');
            col.className = 'stage';
            col.innerHTML = '<h4>' + st.title + '</h4>';
            st.jobs.forEach(function (j) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'job ' + j.status;
                b.textContent = j.name;
                b.addEventListener('click', function () {
                    info.textContent = j.name + ' · ' + j.status + ' · ' + j.duration + 's · ' + j.cmd;
                    box.querySelectorAll('.job').forEach(function (x) {
                        x.style.outline = 'none';
                    });
                    b.style.outline = '2px solid #2563eb';
                });
                col.appendChild(b);
            });
            box.appendChild(col);
        });
        var run = document.createElement('button');
        run.type = 'button';
        run.className = 'job';
        run.style.flexBasis = '100%';
        run.textContent = '▶ Симулировать прогон';
        run.addEventListener('click', function () {
            var jobs = Array.prototype.slice.call(box.querySelectorAll('.stage .job')), i = 0;
            jobs.forEach(function (b) {
                b.className = 'job';
            });
            (function step() {
                if (i >= jobs.length) {
                    info.textContent = 'Pipeline finished: all jobs passed';
                    return;
                }
                var b = jobs[i];
                b.className = 'job running';
                info.textContent = 'running: ' + b.textContent;
                setTimeout(function () {
                    b.className = 'job passed';
                    i++;
                    step();
                }, 350);
            })();
        });
        box.appendChild(run);
        box.appendChild(info);
    }).catch(function () {
        box.textContent = 'Не удалось загрузить pipeline.json';
    });
})();
