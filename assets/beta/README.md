# Ícone beta

Matriz PNG: `app-icon.png`. Edição feita com a ferramenta integrada de geração/edição de imagens, usando o ícone Android do principal como referência. As variantes foram dimensionadas com Sharp para Android, mobile e PWA.

Desde 2.0.55, o ícone adaptativo Android usa o logo original com margens proporcionais em `ic_launcher_foreground.xml` e a faixa azul com letras vetoriais em `beta_launcher_badge.xml`. A matriz PNG permanece nos ícones não adaptativos. A composição vetorial evita que a faixa seja cortada ou fique pequena por causa de dimensões fixas em dp. Verificação instrumentada: `LauncherIconTest`.

Prompt utilizado:

> Edit this existing Android app launcher icon. Preserve the exact original green and yellow Abençoada logo, its shape, details and original white background. Add ONLY a small horizontal solid blue (#1769AA) ribbon at the bottom with the exact lowercase white text "beta", centered, bold clean sans serif, easily legible at small icon sizes. The ribbon should span the icon width, be around 14% of its height, below the original logo without covering it. Square icon, flat artwork, no mockup, no shadows, no new symbols, no red. Save the final image asset for use in the project.
