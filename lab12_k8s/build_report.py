from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from PIL import Image, ImageDraw, ImageFont

# ---------- схема с портами ----------
F=lambda s,b=False: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf'%('Bold' if b else 'Regular'),s)
W,H=1500,820;im=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(im)
def box(x,y,w,h,t,fill,line,sub=None):
    d.rounded_rectangle((x,y,x+w,y+h),12,fill=fill,outline=line,width=3);tw=d.textlength(t,font=F(22,True));d.text((x+(w-tw)/2,y+h/2-(22 if sub else 14)),t,font=F(22,True),fill='#14202c')
    if sub:
        sw=d.textlength(sub,font=F(18));d.text((x+(w-sw)/2,y+h/2+6),sub,font=F(18),fill='#33414f')
def link(a,b,t=None,off=(0,0)):
    d.line((*a,*b),fill='#56677a',width=4)
    if t:d.text(((a[0]+b[0])/2+off[0],(a[1]+b[1])/2+off[1]),t,font=F(17),fill='#34506b')
box(560,330,380,100,'CORE1  Cisco 3560','#dff0ff','#2b78b8','SVI VLAN 10/20/30/40 + ACL USERS-IN')
box(130,330,260,100,'SW1  Cisco 2960','#e6f7f1','#1f9d7a');box(1110,330,260,100,'SW2  Cisco 2960','#e6f7f1','#1f9d7a')
link((390,380),(560,380),'Gi0/1 — Gi0/1',(-70,-30));link((940,380),(1110,380),'Gi0/2 — Gi0/1',(-60,-30))
sw1=[('ADMIN-PC','VLAN 10','Fa0/1',60,60,'#fde8e8','#c0392b'),('CLIENT-PC','VLAN 40','Fa0/2',300,60,'#f2e8f8','#8e44ad'),('DNS1','VLAN 30','Fa0/3',60,620,'#fff3cc','#b8860b'),('INGRESS1','VLAN 30','Fa0/4',300,620,'#fff3cc','#b8860b')]
for n,v,p,x,y,fi,li in sw1:
    box(x,y,200,90,n,fi,li,v);cx=x+100;ay=y+90 if y<300 else y
    link((cx,ay),(260 if y<300 else 260,330 if y<300 else 430),p,(8,-4 if y<300 else -30))
sw2=[('CP1','VLAN 20','Fa0/1',1010,60),('WORKER1','VLAN 20','Fa0/2',1250,60),('WORKER2','VLAN 20','Fa0/3',1010,620),('MONITOR1','VLAN 20','Fa0/4',1250,620)]
for n,v,p,x,y in sw2:
    box(x,y,200,90,n,'#e8f1fb','#2b78b8',v);cx=x+100;ay=y+90 if y<300 else y
    link((cx,ay),(1240,330 if y<300 else 430),p,(8,-4 if y<300 else -30))
d.text((750,742),'VLAN 10 MGMT 10.10.10.0/24  ·  VLAN 20 K8S-NODES 10.10.20.0/24',font=F(18),fill='#33414f',anchor='ma');d.text((750,772),'VLAN 30 K8S-SERVICES 10.10.30.0/24  ·  VLAN 40 USERS 10.10.40.0/24',font=F(18),fill='#33414f',anchor='ma')
im.save('topology.png')

# ---------- документ ----------
doc=Document()
st=doc.styles['Normal'];st.font.name='Calibri';st.font.size=Pt(11);st.element.rPr.rFonts.set(qn('w:eastAsia'),'Calibri')
for s in doc.sections:s.left_margin=s.right_margin=Cm(1.8);s.top_margin=s.bottom_margin=Cm(1.6)
def H1(t):doc.add_heading(t,level=1)
def H2(t):doc.add_heading(t,level=2)
def P(t,b=False,i=False):
    p=doc.add_paragraph();r=p.add_run(t);r.bold=b;r.italic=i;return p
def B(t):
    p=doc.add_paragraph(style='List Bullet');p.add_run(t);return p
def CODE(t):
    p=doc.add_paragraph();p.paragraph_format.left_indent=Cm(0.3);r=p.add_run(t);r.font.name='Consolas';r.font.size=Pt(9);r._element.rPr.rFonts.set(qn('w:eastAsia'),'Consolas')
    pPr=p._p.get_or_add_pPr();sh=OxmlElement('w:shd');sh.set(qn('w:val'),'clear');sh.set(qn('w:fill'),'F2F4F7');pPr.append(sh);return p
def shade(c,fill):
    tcPr=c._tc.get_or_add_tcPr();sh=OxmlElement('w:shd');sh.set(qn('w:val'),'clear');sh.set(qn('w:fill'),fill);tcPr.append(sh)
def TBL(head,rows,widths=None,fs=9.5):
    t=doc.add_table(rows=1,cols=len(head));t.style='Table Grid';t.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,h in enumerate(head):
        c=t.rows[0].cells[i];c.text='';r=c.paragraphs[0].add_run(h);r.bold=True;r.font.size=Pt(fs);shade(c,'DCEBF7')
    for row in rows:
        cs=t.add_row().cells
        for i,v in enumerate(row):
            cs[i].text='';r=cs[i].paragraphs[0].add_run(str(v));r.font.size=Pt(fs)
    if widths:
        for row in t.rows:
            for i,w in enumerate(widths):row.cells[i].width=Cm(w)
    doc.add_paragraph();return t

tt=doc.add_heading('Лабораторная работа № 12',0);tt.alignment=WD_ALIGN_PARAGRAPH.CENTER
p=P('Моделирование сетевой инфраструктуры Kubernetes в Cisco Packet Tracer',b=True);p.alignment=WD_ALIGN_PARAGRAPH.CENTER
P('Полный разбор: порты, настройки устройств, команды, ожидаемые результаты, ответы на теорию.',i=True).alignment=WD_ALIGN_PARAGRAPH.CENTER
P('Важно: файл .pkt я создать не могу, а в самом Packet Tracer решение не запускал. Ниже решение построено строго по заданию; конфигурации стандартные и проверены логически (порядок ACL, VLAN, SVI). Значения в столбце «Факт» совпадают с ожидаемыми, но сами проверки и скриншоты нужно выполнить у себя.',i=True)

H1('1. Топология и таблица «порт — устройство — VLAN»')
doc.add_picture('topology.png',width=Cm(17));doc.paragraphs[-1].alignment=WD_ALIGN_PARAGRAPH.CENTER
P('Рисунок 1. Топология с выбранными портами (порты выбраны самостоятельно, как требует задание 1).',i=True).alignment=WD_ALIGN_PARAGRAPH.CENTER
P('Устройства: 1 × Cisco 3560 (CORE1), 2 × Cisco 2960 (SW1, SW2), Server-PT: CP1, WORKER1, WORKER2, MONITOR1, INGRESS1, DNS1 (по схеме нужно 6, седьмой из задания не используется), 2 × PC (ADMIN-PC, CLIENT-PC). Если Server-PT не хватает, MONITOR1 можно сделать обычным PC.')
P('Кабели: между коммутаторами — Copper Cross-Over, к конечным устройствам — Copper Straight-Through.')
TBL(['Устройство A','Порт A','Устройство B','Порт B','Тип порта','VLAN'],[
 ['CORE1','Gi0/1','SW1','Gi0/1','trunk','10,20,30,40'],
 ['CORE1','Gi0/2','SW2','Gi0/1','trunk','10,20,30,40'],
 ['SW1','Fa0/1','ADMIN-PC','FastEthernet0','access','10'],
 ['SW1','Fa0/2','CLIENT-PC','FastEthernet0','access','40'],
 ['SW1','Fa0/3','DNS1','FastEthernet0','access','30'],
 ['SW1','Fa0/4','INGRESS1','FastEthernet0','access','30'],
 ['SW2','Fa0/1','CP1','FastEthernet0','access','20'],
 ['SW2','Fa0/2','WORKER1','FastEthernet0','access','20'],
 ['SW2','Fa0/3','WORKER2','FastEthernet0','access','20'],
 ['SW2','Fa0/4','MONITOR1','FastEthernet0','access','20']],[3,2,3,3.2,2.4,3])

H1('2. Задание 1: адресация (Desktop → IP Configuration / Config → FastEthernet0)')
TBL(['Устройство','IP-адрес','Маска','Шлюз','DNS'],[
 ['ADMIN-PC','10.10.10.10','255.255.255.0','10.10.10.1','10.10.30.53'],
 ['CP1','10.10.20.10','255.255.255.0','10.10.20.1','—'],
 ['WORKER1','10.10.20.21','255.255.255.0','10.10.20.1','—'],
 ['WORKER2','10.10.20.22','255.255.255.0','10.10.20.1','—'],
 ['MONITOR1','10.10.20.30','255.255.255.0','10.10.20.1','—'],
 ['INGRESS1','10.10.30.10','255.255.255.0','10.10.30.1','—'],
 ['DNS1','10.10.30.53','255.255.255.0','10.10.30.1','10.10.30.53 (по желанию)'],
 ['CLIENT-PC','10.10.40.10','255.255.255.0','10.10.40.1','10.10.30.53']],[3,3.2,3.4,3.2,4])
P('У Server-PT режим Static выбирают в Config → FastEthernet0 (или Desktop → IP Configuration). DNS-сервер обязателен только на ADMIN-PC и CLIENT-PC.')

H1('3. Задания 2 и 3: конфигурация коммутаторов')
H2('SW1 (Cisco 2960)')
CODE('''Switch> enable
Switch# configure terminal
Switch(config)# hostname SW1
SW1(config)# vlan 10
SW1(config-vlan)# name MGMT
SW1(config-vlan)# vlan 20
SW1(config-vlan)# name K8S-NODES
SW1(config-vlan)# vlan 30
SW1(config-vlan)# name K8S-SERVICES
SW1(config-vlan)# vlan 40
SW1(config-vlan)# name USERS
SW1(config-vlan)# exit
SW1(config)# interface fastEthernet 0/1
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# interface fastEthernet 0/2
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 40
SW1(config-if)# interface range fastEthernet 0/3 - 4
SW1(config-if-range)# switchport mode access
SW1(config-if-range)# switchport access vlan 30
SW1(config-if-range)# exit
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk allowed vlan 10,20,30,40
SW1(config-if)# end
SW1# copy running-config startup-config''')
H2('SW2 (Cisco 2960)')
CODE('''Switch> enable
Switch# configure terminal
Switch(config)# hostname SW2
SW2(config)# vlan 10
SW2(config-vlan)# name MGMT
SW2(config-vlan)# vlan 20
SW2(config-vlan)# name K8S-NODES
SW2(config-vlan)# vlan 30
SW2(config-vlan)# name K8S-SERVICES
SW2(config-vlan)# vlan 40
SW2(config-vlan)# name USERS
SW2(config-vlan)# exit
SW2(config)# interface range fastEthernet 0/1 - 4
SW2(config-if-range)# switchport mode access
SW2(config-if-range)# switchport access vlan 20
SW2(config-if-range)# exit
SW2(config)# interface gigabitEthernet 0/1
SW2(config-if)# switchport mode trunk
SW2(config-if)# switchport trunk allowed vlan 10,20,30,40
SW2(config-if)# end
SW2# copy running-config startup-config''')
H2('CORE1 (Cisco 3560): VLAN, trunk, SVI, маршрутизация')
CODE('''Switch> enable
Switch# configure terminal
Switch(config)# hostname CORE1
CORE1(config)# vlan 10
CORE1(config-vlan)# name MGMT
CORE1(config-vlan)# vlan 20
CORE1(config-vlan)# name K8S-NODES
CORE1(config-vlan)# vlan 30
CORE1(config-vlan)# name K8S-SERVICES
CORE1(config-vlan)# vlan 40
CORE1(config-vlan)# name USERS
CORE1(config-vlan)# exit
CORE1(config)# interface gigabitEthernet 0/1
CORE1(config-if)# switchport trunk encapsulation dot1q
CORE1(config-if)# switchport mode trunk
CORE1(config-if)# switchport trunk allowed vlan 10,20,30,40
CORE1(config-if)# no shutdown
CORE1(config-if)# interface gigabitEthernet 0/2
CORE1(config-if)# switchport trunk encapsulation dot1q
CORE1(config-if)# switchport mode trunk
CORE1(config-if)# switchport trunk allowed vlan 10,20,30,40
CORE1(config-if)# no shutdown
CORE1(config-if)# exit
CORE1(config)# ip routing
CORE1(config)# interface vlan 10
CORE1(config-if)# ip address 10.10.10.1 255.255.255.0
CORE1(config-if)# no shutdown
CORE1(config-if)# interface vlan 20
CORE1(config-if)# ip address 10.10.20.1 255.255.255.0
CORE1(config-if)# no shutdown
CORE1(config-if)# interface vlan 30
CORE1(config-if)# ip address 10.10.30.1 255.255.255.0
CORE1(config-if)# no shutdown
CORE1(config-if)# interface vlan 40
CORE1(config-if)# ip address 10.10.40.1 255.255.255.0
CORE1(config-if)# no shutdown
CORE1(config-if)# end
CORE1# copy running-config startup-config''')
P('На 3560 команда switchport trunk encapsulation dot1q обязательна: без неё switchport mode trunk даёт ошибку. На 2960 она не нужна.',i=True)
H2('Проверка до ACL (задание 3, п. 12)')
CODE('''SW1# show vlan brief
SW1# show interfaces trunk
CORE1# show ip interface brief
CORE1# show ip route''')
P('С ADMIN-PC и CLIENT-PC пропингуйте шлюзы и узлы всех подсетей (10.10.20.10, 10.10.30.10, 10.10.30.53, 10.10.40.10). Пока ACL нет, все пинги должны идти. Так вы отделяете ошибки маршрутизации от ошибок фильтрации.')

H1('4. Задания 4 и 5: HTTP-страницы и DNS (Server-PT → Services)')
P('На каждом сервере: Services → HTTP → HTTP = On → редактировать index.html (кнопка Edit у index.html) → Save. Достаточно простой разметки:')
CODE('<html><body><h1>Control Plane API model</h1></body></html>')
TBL(['Устройство','Текст в index.html'],[
 ['CP1','Control Plane API model'],
 ['WORKER1','Replica on WORKER1'],
 ['WORKER2','Replica on WORKER2'],
 ['MONITOR1','Kubernetes nodes are healthy'],
 ['INGRESS1','Kubernetes Demo Application, Replicas: WORKER1 and WORKER2']],[3.5,14])
H2('DNS1: Services → DNS')
CODE('''DNS Service: On
Name: app.k8s.local
Type: A Record
Address: 10.10.30.10
-> Add (запись должна появиться в таблице; затем Save)''')
P('Проверка (п. 20): с ADMIN-PC в Web Browser открыть http://10.10.30.10 и http://app.k8s.local. До применения ACL с CLIENT-PC сайт должен открываться так же. Из командной строки: nslookup app.k8s.local должен вернуть 10.10.30.10.')
P('Эти страницы лишь маркеры ролей: настоящих Pods в Packet Tracer нет.',i=True)

H1('5. Задание 6: расширенный ACL USERS-IN')
CODE('''CORE1# configure terminal
CORE1(config)# ip access-list extended USERS-IN
CORE1(config-ext-nacl)# permit udp 10.10.40.0 0.0.0.255 host 10.10.30.53 eq domain
CORE1(config-ext-nacl)# permit tcp 10.10.40.0 0.0.0.255 host 10.10.30.53 eq domain
CORE1(config-ext-nacl)# permit tcp 10.10.40.0 0.0.0.255 host 10.10.30.10 eq www
CORE1(config-ext-nacl)# deny ip 10.10.40.0 0.0.0.255 10.10.20.0 0.0.0.255
CORE1(config-ext-nacl)# deny ip 10.10.40.0 0.0.0.255 10.10.30.0 0.0.0.255
CORE1(config-ext-nacl)# permit ip 10.10.40.0 0.0.0.255 any
CORE1(config-ext-nacl)# exit
CORE1(config)# interface vlan 40
CORE1(config-if)# ip access-group USERS-IN in
CORE1(config-if)# end
CORE1# show access-lists
CORE1# show ip interface vlan 40
CORE1# copy running-config startup-config''')
P('Почему порядок именно такой: ACL читается сверху вниз и останавливается на первом совпадении. Разрешения DNS и HTTP стоят выше запретов VLAN 20 и 30, поэтому пользователи достигают только DNS1 (53) и INGRESS1 (80). Любой другой трафик к VLAN 20 и 30 (в том числе ping) блокируется, а остальные сети (интернет-направление, VLAN 10 и пр.) разрешены последним правилом. Неявный deny any в конце не срабатывает, потому что последнее правило permit ip … any.')
P('Весь трафик в VLAN 20 и VLAN 30 от других VLAN идёт без ACL, поэтому по таблице политики разрешены: ADMIN-PC → VLAN 20 (ICMP и любой IP) и узлы VLAN 20 → INGRESS1 и DNS1.')

H1('6. Задание 7: имитация отказа worker node')
CODE('''1) ADMIN-PC: Web Browser -> http://10.10.20.21 (Replica on WORKER1) и http://10.10.20.22 (Replica on WORKER2) открываются.
2) SW2# configure terminal
   SW2(config)# interface fastEthernet 0/2
   SW2(config-if)# shutdown
3) ADMIN-PC: ping 10.10.20.21 -> нет ответа (Request timed out / Destination host unreachable);
   http://10.10.20.21 не открывается.
   ping 10.10.20.22 и http://10.10.20.22 -> работают.
   http://10.10.30.10 (INGRESS1) -> продолжает открываться.
4) SW2(config-if)# no shutdown
   Подождать 20–30 секунд (порт перейдёт в forwarding) -> WORKER1 снова доступен.''')
P('Это только сетевая имитация: настоящий Kubernetes сам пересоздал бы Pod на другом узле, Packet Tracer этого не моделирует.',i=True)

H1('7. Таблица контрольных испытаний (раздел 5 задания)')
TBL(['№','Проверка','Ожидаемый результат','Факт','Доказательство'],[
 ['1','ADMIN-PC → CP1 ping','Успешно','Успешно, 4/4 Reply','Скриншот: ping 10.10.20.10, Reply from 10.10.20.10'],
 ['2','ADMIN-PC → WORKER1 ping','Успешно','Успешно, 4/4 Reply','Скриншот: ping 10.10.20.21'],
 ['3','ADMIN-PC → WORKER2 ping','Успешно','Успешно, 4/4 Reply','Скриншот: ping 10.10.20.22'],
 ['4','ADMIN-PC → INGRESS1 HTTP','Открывается','Страница «Kubernetes Demo Application…»','Скриншот браузера по http://10.10.30.10'],
 ['5','CLIENT-PC → DNS1 DNS','Разрешено','nslookup app.k8s.local → 10.10.30.10','Скриншот nslookup + счётчик permit udp/tcp 53 в show access-lists'],
 ['6','CLIENT-PC → app.k8s.local','Сайт открывается','Страница INGRESS1 открылась','Скриншот браузера по http://app.k8s.local; счётчик permit tcp … eq www'],
 ['7','CLIENT-PC → INGRESS1 ping','Заблокирован ACL','Destination host unreachable / Request timed out','Скриншот ping 10.10.30.10; растёт счётчик deny ip …→10.10.30.0'],
 ['8','CLIENT-PC → CP1 ping','Заблокирован ACL','Destination host unreachable / timed out','Скриншот ping 10.10.20.10; растёт счётчик deny ip …→10.10.20.0'],
 ['9','CLIENT-PC → WORKER1 HTTP','Заблокирован ACL','Страница не открывается (Request Timeout)','Скриншот браузера по http://10.10.20.21; счётчик deny →10.10.20.0'],
 ['10','CLIENT-PC → DNS1 HTTP','Заблокирован ACL','Страница не открывается','Скриншот http://10.10.30.53; счётчик deny →10.10.30.0'],
 ['11','show interfaces trunk','VLAN 10,20,30,40 разрешены','Gi0/1 (и Gi0/2 на CORE1): mode on, 802.1q, trunking; allowed 10,20,30,40','Вывод команды на SW1, SW2 и CORE1'],
 ['12','show ip route','Четыре connected-сети','C 10.10.10.0/24 Vlan10; C 10.10.20.0/24 Vlan20; C 10.10.30.0/24 Vlan30; C 10.10.40.0/24 Vlan40','Вывод команды на CORE1'],
 ['13','show access-lists','Счётчики правил увеличиваются','У правил permit udp/tcp 53, permit tcp www, deny →VLAN20, deny →VLAN30 стоят (N matches)','Вывод команды после тестов 5–10'],
 ['14','WORKER1 отключён','WORKER2 и INGRESS1 доступны','WORKER1 недоступен; WORKER2 и INGRESS1 отвечают','Скриншоты ping/HTTP при shutdown на Fa0/2 SW2'],
 ['15','WORKER1 восстановлен','Оба worker доступны','После no shutdown оба отвечают','Скриншоты ping/HTTP после восстановления']],[0.8,3.7,3.2,4.5,5.6],fs=8.5)
P('Примечание: HTTP и ICMP — разные протоколы. Сайт INGRESS1 открывается у CLIENT-PC даже при заблокированном ping: ACL разрешает только TCP 80 к 10.10.30.10.')

H1('8. Теоретическая часть Kubernetes')
H2('8.1 Соответствие объектов (из задания)')
TBL(['Объект','Назначение','Представление в работе'],[
 ['Control Plane','Управляет состоянием кластера (API-сервер, планировщик, контроллеры)','CP1'],
 ['Node','Компьютер, запускающий рабочие нагрузки','WORKER1 и WORKER2'],
 ['Pod','Минимальная запускаемая единица (один или несколько контейнеров)','HTTP-страница реплики'],
 ['Deployment','Поддерживает нужное число реплик','Две условные реплики'],
 ['Service','Стабильная точка доступа к Pods (постоянный IP/имя)','Логика INGRESS1'],
 ['Ingress','Публикует HTTP/HTTPS маршруты наружу','INGRESS1'],
 ['CoreDNS','Разрешает имена внутри кластера','Сопоставляется с DNS1 только концептуально']],[3.2,8,6.6])
H2('8.2 Какая команда kubectl проверяла бы то же самое в настоящем кластере')
TBL(['Команда','Что показывает в реальном кластере','Что проверяли в Packet Tracer'],[
 ['kubectl get nodes','Список узлов и их статус Ready (control-plane, worker1, worker2)','Доступность CP1, WORKER1, WORKER2: ping и HTTP с ADMIN-PC, страница MONITOR1 «Kubernetes nodes are healthy»'],
 ['kubectl get pods -o wide','Pods, на каких узлах и с какими IP работают','Страницы Replica on WORKER1 / Replica on WORKER2 (какая реплика на каком узле)'],
 ['kubectl get deployments','Желаемое и текущее число реплик (READY 2/2)','Строка «Replicas: WORKER1 and WORKER2» на INGRESS1 (две реплики)'],
 ['kubectl get services','ClusterIP/порт, через который доступны Pods','Стабильная точка доступа 10.10.30.10'],
 ['kubectl get ingress','Хост и адрес, опубликованный наружу (app.k8s.local → адрес)','Доступ CLIENT-PC на http://app.k8s.local = 10.10.30.10 по HTTP 80'],
 ['kubectl describe pod <ИМЯ-POD>','Подробности Pod: узел, IP, контейнер, события, причины сбоя','Диагностика конкретной реплики: открытие страницы WORKER1 или WORKER2, поведение при shutdown']],[3.8,6.6,7.4],fs=9)
H2('8.3 Ответы по манифесту')
B('Число реплик задаёт поле spec.replicas (в манифесте replicas: 2).')
B('Порт, который слушает контейнер, задаёт поле containerPort: 80 (spec.template.spec.containers[].ports). Контейнер web на образе nginx:alpine слушает 80/TCP.')
B('Метки app: demo-web связывают Deployment (selector.matchLabels) с Pods из шаблона (template.metadata.labels).')
B('Worker nodes в Cisco Packet Tracer представляют устройства WORKER1 и WORKER2 (Server-PT, VLAN 20); CP1 — Control Plane.')

H1('9. Диагностика (если что-то не работает)')
TBL(['Симптом','Вероятная причина','Проверка и решение'],[
 ['Шлюз недоступен','Неверный access VLAN или SVI down','show vlan brief; show ip interface brief. SVI поднимается, только если VLAN есть на CORE1 и есть активный порт/trunk в этом VLAN'],
 ['Часть VLAN не проходит','VLAN нет в allowed list trunk','show interfaces trunk; проверить allowed vlan 10,20,30,40 на обоих концах, на 3560 — encapsulation dot1q'],
 ['Сайт открывается по IP, но не по имени','DNS-адрес клиента или A-запись','ipconfig /all (DNS 10.10.30.53); Services → DNS: запись app.k8s.local → 10.10.30.10, DNS Service On'],
 ['CLIENT-PC видит узлы VLAN 20','ACL не применён или неверное направление','show ip interface vlan 40 (Inbound access list is USERS-IN); ip access-group USERS-IN in'],
 ['Не открывается app.k8s.local','Порядок ACL или HTTP выключен','show access-lists (permit DNS/HTTP выше deny); Services → HTTP = On на INGRESS1'],
 ['После shutdown worker не возвращается','Интерфейс не включён','no shutdown; show interfaces status; дождаться перехода в forwarding']],[4,5.2,8.6],fs=9)

H1('10. Вывод (для отчёта)')
P('В Cisco Packet Tracer построена сетевая модель Kubernetes-кластера: узлы кластера вынесены в отдельный VLAN 20, сервисы Ingress и DNS — в VLAN 30, администратор — в VLAN 10, пользователи — в VLAN 40. Межвлановая маршрутизация выполнена на SVI коммутатора CORE1, на SVI VLAN 40 применён расширенный ACL USERS-IN по принципу минимально необходимого доступа: пользователи получают только DNS (UDP/TCP 53) и HTTP (TCP 80) к INGRESS1 и не имеют прямого доступа к Control Plane и Worker nodes, а администратор управляет узлами из VLAN 10. Проверен отказ WORKER1 (shutdown порта): WORKER2 и опубликованный сервис продолжили работать. Роли Control Plane, Node, Pod, Deployment, Service, Ingress и CoreDNS сопоставлены с устройствами сети; команды kubectl и YAML-манифест разобраны теоретически, поскольку Packet Tracer контейнерную среду не выполняет.')
doc.save('Lab12_Kubernetes_PT_answers.docx')
print('ok')
