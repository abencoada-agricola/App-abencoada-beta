# Ícone beta

Matriz atual: `app-icon.svg`, com logo original incorporado e letras vetoriais. Desde 2.0.56, o texto é `teste`, a faixa azul chega até o rodapé e o logo está centralizado na área branca. `app-icon.png` e as variantes Android/mobile/PWA são renderizações dessa composição, dimensionadas com Sharp. As letras são contornos de Arial Bold; não dependem de fontes instaladas no aparelho.

Desde 2.0.55, o ícone adaptativo Android usa o logo original com margens proporcionais em `ic_launcher_foreground.xml` e a faixa azul com letras vetoriais em `beta_launcher_badge.xml`. A matriz PNG permanece nos ícones não adaptativos. A composição vetorial evita que a faixa seja cortada ou fique pequena por causa de dimensões fixas em dp. Verificação instrumentada: `LauncherIconTest`.

Prompt histórico da primeira imagem beta, substituída pela composição nativa acima:

> Edit this existing Android app launcher icon. Preserve the exact original green and yellow Abençoada logo, its shape, details and original white background. Add ONLY a small horizontal solid blue (#1769AA) ribbon at the bottom with the exact lowercase white text "beta", centered, bold clean sans serif, easily legible at small icon sizes. The ribbon should span the icon width, be around 14% of its height, below the original logo without covering it. Square icon, flat artwork, no mockup, no shadows, no new symbols, no red. Save the final image asset for use in the project.
