/* Минимальная подсветка синтаксиса: yaml, python, bash, json, docker. Без внешних CDN. */
(function () {
    var KW = /\b(def|class|import|from|return|if|else|elif|for|while|with|as|try|except|raise|yield|lambda|None|True|False|FROM|RUN|COPY|WORKDIR|CMD|ENV)\b/g;

    function paint(el, lang) {
        var src = el.textContent, out = [], re;
        if (lang === 'yaml') re = /(#[^\n]*)|(^[\s-]*[\w.$-]+(?=:))|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(true|false|null|always|on_failure|on_success)\b|\b(\d+[smhd]?)\b/gm;
        else if (lang === 'json') re = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+\.?\d*)/g;
        else if (lang === 'python') re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\d+)\b/g;
        else re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\$\{?\w+\}?)/g;
        var last = 0, m;
        while ((m = re.exec(src)) !== null) {
            out.push(esc(src.slice(last, m.index)));
            var t = m[0], cls = 'tok-str';
            if (/^#/.test(t)) cls = 'tok-com';
            else if (/^["']/.test(t)) cls = m[2] ? 'tok-key' : 'tok-str';
            else if (/^-?\d/.test(t)) cls = 'tok-num';
            else if (/^\$/.test(t)) cls = 'tok-num';
            else cls = 'tok-key';
            out.push('<span class="' + cls + '">' + esc(t) + '</span>');
            last = m.index + t.length;
        }
        out.push(esc(src.slice(last)));
        var html = out.join('');
        if (lang === 'python' || lang === 'docker') html = html.replace(KW, '<span class="tok-kw">$&</span>');
        el.innerHTML = html;
    }

    function esc(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    document.querySelectorAll('pre code').forEach(function (el) {
        var lang = (el.className.match(/language-(\w+)/) || [])[1] || 'bash';
        paint(el, lang);
    });
})();
