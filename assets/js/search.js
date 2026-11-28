(function () {
    var input = document.getElementById('q'), hits = document.getElementById('hits');
    if (!input) return;
    var root = document.body.dataset.root || '';
    var index = null;

    function load() {
        if (index) return Promise.resolve(index);
        return fetch(root + 'search-index.json').then(function (r) {
            return r.json();
        })
            .then(function (d) {
                index = d;
                return d;
            }).catch(function () {
                index = [];
                return index;
            });
    }

    input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        if (q.length < 2) {
            hits.style.display = 'none';
            hits.innerHTML = '';
            return;
        }
        load().then(function (rows) {
            var found = rows.filter(function (r) {
                return (r.title + ' ' + r.text).toLowerCase().indexOf(q) !== -1;
            }).slice(0, 8);
            hits.innerHTML = found.length
                ? found.map(function (r) {
                    return '<a href="' + root + r.url + '">' + r.title + '</a>';
                }).join('')
                : '<a>Ничего не найдено</a>';
            hits.style.display = 'block';
        });
    });
    document.addEventListener('click', function (e) {
        if (!hits.contains(e.target) && e.target !== input) hits.style.display = 'none';
    });
})();
