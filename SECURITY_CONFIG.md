# Конфигурация безопасности: kultyapka3.dpdns.org

> Фиксация настроек защиты Cloudflare (тариф Free) для сайта.
>
> Актуально на 29.11.2026.

---

## 1. Защищаемые ресурсы

| Ресурс | Адрес | Origin | Проксирование |
|---|---|---|---|
| Статический сайт | https://lestrade16.dpdns.org/ | GitHub Pages (lestrade16.github.io) | CNAME `@`, Proxied |
| Динамический API | https://api.lestrade16.github.io// | Flask на Render | CNAME `api`, Proxied |

---

## 2. Активные правила WAF (Security → Security rules → Custom rules)

| № | Имя | Действие | Выражение                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Что блокирует |
|---|---|---|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---|
| 1 | Блокировка логина | Block | `(http.request.uri.path contains "/login")`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | доступ к форме входа |
| 2 | Блокировка сканеров директорий | Block | `(http.request.uri contains "../") or (http.request.uri.path contains "/etc/passwd")`                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Path Traversal |
| 3 | Блокировка популярных сканеров | Block | `(http.user_agent contains "sqlmap") or (http.user_agent contains "SQLMAP") or (http.user_agent contains "nmap") or (http.user_agent contains "NMAP") or (http.user_agent contains "metasploit") or (http.user_agent contains "burp")`                                                                                                                                                                                                                                                                                                  | запросы от sqlmap, nmap, metasploit, burp |
| 4 | Защита админки по IP | Block | `(http.request.uri.path contains "/admin" or http.request.uri.path contains "/wp-admin") and not ip.src in {1**.2**.1**.**}`                                                                                                                                                                                                                                                                                                                                                                                                            | доступ к админ-панели со всех адресов |
| 5 | SQL-Инъекция | Block | `(http.request.uri.query contains "UNION" and http.request.uri.query contains "SELECT") or (http.request.uri.query contains "union" and http.request.uri.query contains "select") or (http.request.uri.query contains "' OR 1=1") or (http.request.uri.query contains "' or 1=1") or (http.request.uri.query contains "'%20or%201=1") or (http.request.uri.query contains "'%20or%201=1") or (http.request.uri.query contains "or%201=1") or (http.request.uri.query contains "OR%201=1") or (http.request.uri.query contains "1=1--")` | UNION-based SQLi и тавтологии в параметрах |

Правила выполняются сверху вниз, все сохранены через Deploy (не черновики).

---

## 3. Rate Limiting

| Параметр | Значение |
|---|---|
| Правило | одно глобальное (на Free доступен единственный слот) |
| Условие | URI Path starts with `/` |
| Характеристика | IP |
| Порог | 10 запросов за 10 секунд |
| Действие | Block на 10 секунд |

---

## 4. Доверенные IP-адреса

| IP | Доступ | Примечание |
|---|---|---|
| 1**.2**.1**.** | `/admin`, `/wp-admin` (белый список правила 4) | текущий выходной адрес; при смене адреса провайдером или VPN обновить множество в правиле 4 |

**Примечание:** IP-адрес замаскирован `**` для безопасности.

---

## 4. SSL/TLS и протоколы

| Параметр | Значение |
|---|---|
| Режим SSL/TLS | Full |
| Always Use HTTPS | вкл. |
| Minimum TLS Version | 1.2 |
| TLS 1.3 | вкл. |
| Opportunistic Encryption | вкл. |
| Automatic HTTPS Rewrites | вкл. |
| HTTP/2, Brotli | включены всегда, тумблеров не имеют |
| HTTP/3 (QUIC), 0-RTT | вкл. (Speed → Settings) |

---

## 5. Заголовки безопасности (Rules → Response Header Transform Rule «Security header»)

| Заголовок | Значение | Назначение |
|---|---|---|
| X-Content-Type-Options | nosniff | запрет сниффинга MIME-типа |
| X-Frame-Options | SAMEORIGIN | защита от кликджекинга |

---

## 6. Защита от ботов и DDoS

| Компонент | Состояние |
|---|---|
| Bot Fight Mode | On |
| HTTP DDoS attack protection | вкл. + override «Защита от брутфорса»: Managed Challenge, Sensitivity Medium, все запросы |
| Security Level | автоматический «always protected» (ручной переключатель на Free недоступен) |
| Cloudflare Managed Ruleset | недоступен на Free (платный) |
| Under Attack Mode | применялся точечно в ЛР 3.1, в постоянном режиме выключен |

---

## 7. Уведомления

| Алерт | Статус | Примечание |
|---|---|---|
| HTTP DDoS Attack Alert | вкл., получатель: <твой email> | работоспособность канала проверена кнопкой Test |
| WAF Action | недоступен на Free | мониторинг вручную через Security → Analytics |
| Health Check / Origin Error Rate | недоступны на Free (платные) | доступность Origin проверяется вручную |

---

## 8. План реагирования на инциденты

| № | Ситуация | Порядок действий |
|---|---|---|
| 1 | Получен алерт о DDoS | Security → Analytics: оценить масштаб; при необходимости включить Under Attack Mode, после окончания атаки обязательно выключить |
| 2 | Подозрительная активность WAF | Security → Analytics, фильтр Action = Block: выявить IP-источники и сработавшие правила |
| 3 | Ложное срабатывание правила | временно отключить правило в Security → Security rules, исправить выражение, включить обратно |
| 4 | Сам себя заблокировал (сменился IP) | обновить множество IP в правиле 4 или временно отключить правило |
| 5 | Origin недоступен | проверить статус GitHub Pages и Render (Free-инстанс Render засыпает после ~15 мин простоя), проверить сертификат custom domain |
| 6 | На сайте устаревшая версия файла | Caching → Configuration → Purge Everything или Custom Purge по точному URL, включая `?v=N` |
| 7 | Любое изменение конфигурации | зафиксировать в настоящем файле и закоммитить в репозиторий |

---

## 9. Контакты для экстренного реагирования

| Роль | Контакт                                                                                    |
|---|--------------------------------------------------------------------------------------------|
| Владелец сайта и аккаунта Cloudflare | Igor, igor******@gmail.com, GitHub: kultyapka3                                             |
| Репозитории | https://github.com/kultyapka3/kultyapka3.github.io, https://github.com/kultyapka3/slow-api |
