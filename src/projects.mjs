export const author = 'Diego Mínguez de León'
export const github = 'https://github.com/DiciMinuti'
export const linkedin = 'https://www.linkedin.com/in/diego-minguez/'
export const fi3ld = 'https://fi3ldalpha.com/'
export const source = 'https://github.com/fi3ld-org/'
export const projects = [
  {
    id: 'file-views', name: 'File Views', tech: 'TypeScript', file: 'src/index.ts',
    en: {
      brief: 'Edit one file in two places.',
      tip: 'Open a file from Map. Use the arrow beside its name to go back in just that pane.',
      steps: ['Scroll both panes to the top. Edit the title on the left. Both views update, but each keeps its own scroll position.',
        'Open main, enter a branch name and choose Create branch. Commit your edit there, then switch to main to see the original.',
        'Choose 4 panes. Click the bottom right editor, open Map and select review.md. Use the arrow by the filename to return to the previous file in that pane.',
        'Switch back to 2 panes. Open History to read earlier versions on this branch.'],
      design: 'I keep the text under a file ID and give each editor a separate view ID. When text changes, the model adjusts every selection that refers to that file. Each pane keeps its own reading position and file history. In a separate tab, browser Back restores the layout and active pane.',
    },
    es: {
      brief: 'Edita un archivo en dos paneles.',
      tip: 'Abre un archivo en Map. La flecha junto al nombre te devuelve al archivo anterior de ese panel.',
      steps: ['Ve al principio en los dos paneles. Cambia el título en el de la izquierda. Ambos se actualizan, pero cada uno mantiene su posición de lectura.',
        'Pulsa main, escribe un nombre y elige Create branch. Guarda los cambios con Commit y vuelve a main para ver el original.',
        'Elige 4 panes. Pulsa en el editor de abajo a la derecha, abre Map y selecciona review.md. Pulsa la flecha junto al nombre del archivo para volver al anterior en ese panel.',
        'Vuelve a 2 panes. En History puedes consultar las versiones anteriores de la rama activa.'],
      design: 'El texto pertenece al archivo y cada editor tiene su propio identificador. Cuando cambia el texto, el modelo ajusta las selecciones de todas las vistas de ese archivo. Cada panel recuerda su posición de lectura y su historial de archivos. En una pestaña aparte, el botón Atrás del navegador recupera la distribución y el panel activo.',
    },
  },
  {
    id: 'split', name: 'Split', tech: 'React · TypeScript', file: 'src/Split.tsx',
    en: {
      brief: 'Arrange up to four panes.',
      tip: 'Drag a divider to resize a pane. Release at the edge to close it.',
      steps: ['Drag a divider. Press Escape before letting go to cancel. You can also focus a divider and use the arrow keys.',
        'Choose Grid. Scroll down in the bottom-right manuscript, then close the illustration above it.',
        'The manuscript expands to fill the column. Its place in the story stays independent of the other copy.'],
      design: 'Two panes can show the same file. I use the position of each pane as its React key. When you close a neighbor, CSS expands the remaining pane and React can keep its existing editor mounted.',
    },
    es: {
      brief: 'Organiza hasta cuatro paneles.',
      tip: 'Arrastra un separador hasta el borde para cerrar un panel.',
      steps: ['Arrastra un separador. Pulsa Esc antes de soltarlo para cancelar. También puedes seleccionarlo con el tabulador y usar las flechas.',
        'Elige Grid. Baja un poco en el manuscrito de abajo a la derecha y cierra la ilustración que tiene encima.',
        'El manuscrito ocupa toda la columna. Cada copia conserva su propia posición de lectura.'],
      design: 'Dos paneles pueden mostrar el mismo archivo. Uso la posición de cada panel como clave en React. Al cerrar el contiguo, CSS amplía el panel que queda y React puede mantener el mismo editor en pantalla.',
    },
  },
  {
    id: 'map', name: 'Map', tech: 'TypeScript · SVG', file: 'src/layout.ts',
    en: {
      brief: 'Explore a botanical tree.',
      tip: 'Drag the background to move around. Choose Fit to view to recenter.',
      steps: ['Select a leaf to inspect its botanical illustration.',
        'Choose Collapse all. Search for “maple” and select the result. The atlas opens the path to it.',
        'Drag the empty background to pan at any zoom. Fit to view recenters the tree.'],
      design: 'I wanted a tree I could search even when most of it was folded away. The layout function places nodes using their measured sizes. The renderer draws the branches and handles navigation. The same layout also works with React Flow.',
    },
    es: {
      brief: 'Recorre un atlas botánico.',
      tip: 'Arrastra el fondo para moverte. Pulsa Fit to view para volver a centrar el mapa.',
      steps: ['Elige una hoja para ver la ilustración botánica.',
        'Pulsa Collapse all. Busca «maple» y elige el resultado. El atlas despliega la rama que contiene el arce.',
        'Arrastra el fondo para moverte por el mapa con cualquier nivel de zoom. Pulsa Fit to view para centrarlo.'],
      design: 'Quería poder buscar en un árbol aunque casi todas las ramas estuvieran plegadas. La función de cálculo coloca cada elemento según su tamaño. La interfaz dibuja las ramas y se encarga de la navegación. El mismo cálculo sirve para React Flow.',
    },
  },
  {
    id: 'gestures', name: 'Gestures', tech: 'TypeScript · Pointer Events', file: 'src/index.ts',
    en: {
      brief: 'Reorder a mixtape.',
      tip: 'Browse with the arrows. Press Space to pick up a track, then again to drop it.',
      steps: ['Drag a sleeve over another track. The covers shift to show the proposed order.',
        'Press Escape before releasing. The move disappears. Try again and release to keep it.',
        'You can also tap two covers. With the keyboard, browse with the arrows, press Space, move with the arrows and press Space again.'],
      design: 'A press might be a click or the start of a drag. I wait for a small amount of movement, then capture the pointer on a stable element. The list changes only on release, so cancelling a drag leaves the original order intact.',
    },
    es: {
      brief: 'Cambia el orden de los discos.',
      tip: 'Elige un disco con las flechas. Pulsa la barra espaciadora para cogerlo y otra vez para soltarlo.',
      steps: ['Arrastra una carátula sobre otra. Los discos se apartan para mostrar dónde quedará.',
        'Pulsa Esc antes de soltarla para cancelar. Repite el gesto y suelta para confirmar.',
        'También puedes tocar dos carátulas. Con el teclado, elige una con las flechas, pulsa la barra espaciadora, muévela con las flechas y vuelve a pulsar la barra para soltarla.'],
      design: 'Al pulsar, aún no sé si quieres hacer clic o arrastrar. Espero a que el puntero se desplace unos píxeles y lo capturo en un elemento estable. El orden de la lista solo cambia al soltar. Si cancelas, todo vuelve a su sitio.',
    },
  },
  {
    id: 'git', name: 'Git file history', tech: 'Node.js · Git', file: 'src/index.ts',
    en: {
      brief: 'Try a palette on a new branch.',
      tip: 'Choose a past color palette and create a branch from it.',
      steps: ['Choose “Try warm sandstone” in the commit history. The print shows the colors saved at that point.',
        'Click New branch, name it morning and change the color of the sky. Write a short message and commit.',
        'Open palette.css and palette.json to see both saved files. Switch back to main to compare.'],
      design: 'The Node.js library writes several files in one Git commit without checking out a working copy. It updates the branch only if its tip is still the revision the editor started from. That protects a newer save from being overwritten.',
    },
    es: {
      brief: 'Prueba colores en otra rama.',
      tip: 'Elige una paleta del historial y crea una rama a partir de ella.',
      steps: ['Elige «Try warm sandstone» en el historial. El paisaje recupera los colores de esa versión.',
        'Pulsa New branch, llama morning a la rama y cambia el color del cielo. Escribe un mensaje y pulsa Commit changes.',
        'Abre palette.css y palette.json para ver los dos archivos guardados. Vuelve a main para comparar.'],
      design: 'La librería de Node.js guarda varios archivos en un solo commit de Git sin crear una copia de trabajo. Solo actualiza la rama si su último commit sigue siendo el que tenía el editor al empezar. Así se evita sobrescribir un cambio posterior.',
    },
  },
]
