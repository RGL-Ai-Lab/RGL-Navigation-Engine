![RGL Navigation Engine](docs/banner.svg)

# RGL Navigation Engine
[English](README.md) · [Licencja](LICENSE)

Lekki silnik nawigacji bez zewnętrznych bibliotek. Odłącza nieaktywne widoki od DOM, obsługuje jawne trasy nadrzędne i gest cofania. Natywne kotwice pozostają dostępne jako fallback.

    git clone https://github.com/RGL-Ai-Lab/RGL-Navigation-Engine.git
    cd RGL-Navigation-Engine
    python3 -m http.server 8000 --bind 127.0.0.1

Otwórz http://127.0.0.1:8000/demo/. Integracja: sekcje z data-route i unikalnymi id, opcjonalne data-parent, zwykłe linki hash oraz data-back. Zaimportuj mountNavigation z navigation.mjs. Szczegóły w demonstracji.

    node --test tests/*.test.mjs

Wersja 0.1.0: wymaga nowoczesnej przeglądarki; :has() służy wyłącznie demonstracyjnemu fallbackowi CSS. Gesty i płynność należy dodatkowo zweryfikować na fizycznym urządzeniu. Nie obniżaj CSP. Nie jest to pełny panel RGL ani mechanizm logowania; nie zawiera danych prywatnej infrastruktury.
