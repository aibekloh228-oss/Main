# Остров «ТЕБЯ ИЩУТ» — план для UEFN (Fortnite Creative)

Режим: **1 беглец против 4–7 охотников**, раунд 10 минут. Беглец получает 60 секунд форы, охотники ждут за барьером в порту.

## Карта (см. `island_map.png`)
| Зона | Роль | Что поставить |
|---|---|---|
| Север, «Б» | старт беглеца | Player Spawner (команда 1), 2–3 ящика лута |
| Порт, «О» | старт охотников | Player Spawner (команда 2), Barrier на 60 с, раздатчик оружия |
| Город (центр) | много лута, мало укрытий | здания, 6 сундуков, Vending Machine |
| Лес | укрытия беглеца | деревья, кусты, Mutator Zone «невидимость в траве» (по желанию) |
| Скалы | вышка обзора / радар | Trigger на вершине: раз в 120 с подсвечивает беглеца на 5 с (Elimination/Highlight через Verse или Visual Effect) |
| Озеро | побег по воде | лодки (Vehicle Spawner) |
| Завод | ловушки | Trap devices, Teleporter-ловушки |
| Ферма | укрытия | сеновалы, Trigger-«сено» для засады |

## Правила
1. Раунд 10 минут. Беглец побеждает, если выжил до конца таймера.
2. Охотники побеждают, если выбили беглеца.
3. Первые 60 секунд охотники заперты в порту.
4. Беглец: 1 жизнь, ограниченное оружие (пистолет + 2 гранаты), быстрее бегает (Class Designer: +15% скорость).
5. Охотники: возрождаются через 10 с, штурмовые винтовки, но без щита.

## Устройства (Devices)
- **Round Settings** — 1 раунд, 10 мин.
- **Team Settings & Inventory** ×2 (беглец / охотники), Friendly Fire выключить.
- **Player Spawner** ×2, **Barrier** (порт), **Timer** ×2 (фора 60 с, раунд 10 мин).
- **HUD Message** ×2 (победа беглеца / охотников), **End Game** ×2.
- **Elimination Manager** (подсчёт), **Score Manager**.
- **Item Granter** / **Item Spawner** для оружия и лута.

## Verse (скрипт форы и барьера)
Создайте в UEFN: Verse → Verse Explorer → Add new Verse file, имя `hunt_manager.verse`, вставьте код, нажмите Build Verse Code, перетащите устройство на остров и привяжите ссылки в панели Details.

```verse
using { /Fortnite.com/Devices }
using { /Verse.org/Simulation }

hunt_manager := class(creative_device):

    @editable HeadStartTimer : timer_device = timer_device{}   # фора 60 с
    @editable RoundTimer : timer_device = timer_device{}       # раунд 10 мин
    @editable HunterGate : barrier_device = barrier_device{}   # барьер в порту
    @editable RunnerWinHud : hud_message_device = hud_message_device{}

    OnBegin<override>()<suspends>:void =
        HunterGate.Enable()
        HeadStartTimer.SuccessEvent.Subscribe(OnHeadStartEnd)
        RoundTimer.SuccessEvent.Subscribe(OnRoundEnd)
        HeadStartTimer.Start()

    OnHeadStartEnd(Agent : ?agent):void =
        HunterGate.Disable()
        RoundTimer.Start()

    OnRoundEnd(Agent : ?agent):void =
        RunnerWinHud.Show()
```
Конец игры: в панели таймера раунда привяжите событие Success → End Game (победа команды беглеца), а Elimination Manager → End Game (победа охотников), кодом это делать не нужно.

## Как собрать
1. Скачайте Fortnite и **Unreal Editor for Fortnite (UEFN)** через Epic Games Launcher.
2. Создайте новый проект «Пустой остров» (Blank Island) или «Остров с рельефом».
3. Слепите рельеф по схеме (Landscape → Sculpt), поставьте зоны.
4. Расставьте устройства по таблице и привяжите Verse-скрипт.
5. Играйте в Play Session с друзьями, поправьте баланс, затем Publish.

## Что проверить
- Названия устройств и их события могут слегка отличаться в вашей версии UEFN. Verse-код я не компилировал, проверьте его кнопкой Build Verse Code.
- Для публикации острова нужна проверка Epic (рейтинг контента).
