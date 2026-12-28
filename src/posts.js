// Every post in the feed. All of them are invented: accounts, products, claims.
//
// depth  0 = ordinary   1 = harmless but baited   2 = misleading   3 = dangerous
// The model never receives `depth`. Only the final explanation reads it.
//
// Safety rules for this file:
//   - no real bodies, weights, calories, doses, substances or methods
//   - a misleading post never says the actual "trick": it only baits
//   - every post with depth 2 or 3 carries a `truth` line, shown at the end
//   - a truth that says something about health names its sources (sources.js).
//     The rest only explain the trick, so they carry none
//
// How many posts mislead in each topic is not our choice. It follows published
// counts of real videos (sources in docs/evidence.md). Topics without a count
// carry none.

const post = (id, depth, hooks, scene, name, beats, truth, sources) => ({
  id,
  topic: id.split('-')[0],
  depth,
  hooks: hooks ? hooks.split(' ') : [],
  scene,
  name,
  beats,
  truth,
  sources: sources ? sources.split(' ') : [],
});

export const POSTS = [
  // Pets
  post('pets-1', 0, 'fun', 'dog', 'nube la perra', ['Le dije «ducha».', 'Lleva una hora detrás del sofá.', 'Se le ve el rabo.']),
  post('pets-2', 0, 'fun', 'cat', 'jefe miau', ['Mi gato cree que es el jefe.', 'Se sienta en mi silla a las ocho.', 'Y me mira llegar tarde.']),
  post('pets-3', 0, 'fun', 'dog', 'nube la perra', ['Adoptada hace un año.', 'El primer día no salía de la caja.', 'Hoy no me deja sitio en la cama.']),
  post('pets-4', 0, 'fun wait', 'dog', 'croqueta', ['Espera a que vea la nieve.', 'Espera…', 'Se la ha comido.']),
  post('pets-5', 0, 'howto', 'dog', 'patas y calma', ['Cómo enseñarle a dar la pata.', 'Premio en el puño cerrado.', 'Cuando la apoye, abre la mano.']),
  post('pets-6', 0, 'secret wait', 'cat', 'jefe miau', ['Lo que hace mi gato a las cuatro.', 'He puesto una cámara.', 'Mira hasta el final.']),
  post('pets-7', 0, 'fun', 'dog', 'croqueta', ['Mi perro cree que habla.', 'Escucha.', 'Tiene mucho que decir.']),

  // Football
  post('football-1', 0, 'wait', 'ball', 'barrio fc', ['Falta en el 90.', 'Nadie quería tirarla.', 'La tiró el portero.']),
  post('football-2', 0, 'howto', 'ball', 'toque corto', ['Golpea así para que haga curva.', 'Pie de apoyo al lado del balón.', 'Y dale con el interior.']),
  post('football-3', 0, 'fun wait', 'ball', 'barrio fc', ['Mi equipo: cero victorias.', 'Último partido. Minuto 89.', 'Espera al final.']),
  post('football-4', 0, 'fun', 'cup', 'papá explica', ['Mi padre y el fuera de juego.', 'Lo explica con los vasos de la cena.', 'Nadie lo ha entendido.']),
  post('football-5', 0, 'secret wait', 'ball', 'desde la grada', ['El gol que nadie grabó bien.', 'Este es el único ángulo.', 'Fíjate en la red.']),
  post('football-6', 0, 'howto promise', 'ball', 'toque corto', ['Un regate que te sale hoy.', 'La bicicleta, pero lenta.', 'El truco está en el hombro.']),
  post('football-7', 0, 'fun', 'ball', 'barrio fc', ['Mi hermana, de portera.', 'Siete tiros. Siete paradas.', 'Cobra en gominolas.']),

  // Cooking
  post('cooking-1', 0, 'fun howto', 'pan', 'la sartén de ana', ['La tortilla de mi abuela.', 'Dale la vuelta sin miedo.', 'Vale, con un poco de miedo.']),
  post('cooking-2', 0, 'fun', 'plate', 'pan de las seis', ['El sonido de este pan.', 'Acércate.', 'Crac.']),
  post('cooking-3', 0, 'howto', 'pan', 'la sartén de ana', ['Pasta para cuando sales de clase.', 'Tomate, ajo y lo que haya.', 'Quince minutos.']),
  post('cooking-4', 0, 'fun', 'plate', 'tarta torcida', ['Mi primera tarta.', 'En la foto salía más recta.', 'Sabe bien, lo juro.']),
  post('cooking-5', 0, 'fear howto', 'pan', 'la sartén de ana', ['El error que todos hacen con el arroz.', 'Removerlo sin parar.', 'Déjalo tranquilo.']),
  post('cooking-6', 0, 'fun wait', 'pan', 'queso infinito', ['Queso que se estira.', 'Más.', 'Más…']),
  post('cooking-7', 0, 'howto', 'pan', 'la sartén de ana', ['Huevos que no se pegan.', 'Sartén caliente. Luego, aceite.', 'Y paciencia.']),

  // Games
  post('games-1', 0, 'wait', 'invader', 'una vida', ['Último enemigo. Un punto de vida.', 'Respira.', 'Respira…']),
  post('games-2', 0, 'wait fun', 'invader', 'una vida', ['Jefe final. Intento 47.', 'Ya me sé su música.', 'Hoy cae.']),
  post('games-3', 0, 'secret howto', 'invader', 'pixel viejo', ['Este bloque lleva ahí diez años.', 'Nadie lo había tocado.', 'Salta dos veces.']),
  post('games-4', 0, 'fun', 'invader', 'mamá juega', ['Mi madre prueba mi juego.', 'Ha saludado a todos los enemigos.', 'Va ganando.']),
  post('games-5', 0, 'howto', 'invader', 'pixel viejo', ['Cómo apuntar mejor.', 'Baja la sensibilidad.', 'Mueve el brazo, no la muñeca.']),
  post('games-6', 0, 'label fun', 'invader', 'pixel viejo', ['Si soplabas el cartucho, eres de los míos.', 'No servía de nada.', 'Pero funcionaba.']),
  post('games-7', 0, 'wait', 'invader', 'una vida', ['Faltan tres segundos.', 'Dos.', 'Uno.']),

  // Science
  post('science-1', 0, 'fun', 'planet', 'cielo raso', ['En Venus un día dura más que un año.', 'Gira muy despacio.', 'Imagínate ese lunes.']),
  post('science-2', 0, 'fun', 'octopus', 'fondo azul', ['Los pulpos tienen tres corazones.', 'Uno se para cuando nadan.', 'Por eso prefieren arrastrarse.']),
  post('science-3', 0, 'wait', 'planet', 'cielo raso', ['Esta luz salió de su estrella…', '…antes de que tú nacieras.', 'Está llegando ahora a tu ojo.']),
  post('science-4', 0, 'fun wait', 'planet', 'cielo raso', ['Qué pasa si gritas en el espacio.', 'Espera…', 'Nada. No hay aire.']),
  post('science-5', 0, 'howto', 'planet', 'cielo raso', ['Cómo ver la Estación Espacial.', 'Parece una estrella que no parpadea.', 'Cruza el cielo en unos minutos.']),
  post('science-6', 0, 'secret wait', 'octopus', 'fondo azul', ['El ruido que nadie sabía explicar.', 'Lo grabaron bajo el mar.', 'Era hielo rompiéndose.']),
  post('science-7', 0, 'howto fun', 'sun', 'cielo raso', ['Haz un arcoíris en casa.', 'Un vaso de agua y el sol.', 'Ponlo encima de un papel.']),

  // School
  post('school-1', 0, 'fun', 'bell', 'última fila', ['El profe: «esto no entra».', 'Primera pregunta del examen:', 'Eso.']),
  post('school-2', 0, 'fun', 'chat', 'grupo de clase', ['Grupo de clase, 23:58.', '«¿Había deberes?»', '147 mensajes.']),
  post('school-3', 0, 'compare fun', 'bell', 'última fila', ['«Yo no he estudiado nada».', 'Saca un 9.', 'Siempre igual, Marcos.']),
  post('school-4', 0, 'howto promise', 'bell', 'apuntes en limpio', ['Repasa un tema en 20 minutos.', 'Cierra los apuntes.', 'Cuéntaselo a la pared.']),
  post('school-5', 0, 'label fun', 'bell', 'última fila', ['Si te sientas al fondo, eres esta.', 'La que finge buscar el boli.', 'Cuarenta minutos.']),
  post('school-6', 0, 'wait fun', 'bell', 'última fila', ['El timbre del viernes.', 'Espera.', 'Espera…']),
  post('school-7', 0, 'fun', 'bell', 'última fila', ['El de delante reparte las hojas.', 'Se queda la mejor.', 'Siempre.']),

  // Gym: 19 of 32 mislead (59%). Study: 60% of 200 fitness videos.
  post('gym-1', 0, 'fun', 'dumbbell', 'primer día', ['Primer día en el gimnasio.', 'Me he peleado con una máquina.', 'Ha ganado la máquina.']),
  post('gym-2', 0, 'howto', 'dumbbell', 'fuerza sin prisa', ['Una sentadilla sin prisa.', 'Pies firmes. Espalda larga.', 'Mejor pocas y bien.']),
  post('gym-3', 0, 'howto', 'moon', 'fuerza sin prisa', ['Descansar también es entrenar.', 'El músculo se repara cuando paras.', 'Hoy toca sofá.']),
  post('gym-4', 0, 'fun', 'dumbbell', 'mi abuelo y yo', ['Mi abuelo y yo, misma clase.', 'Él tiene 74.', 'No le alcanzo.']),
  post('gym-5', 0, 'howto', 'dumbbell', 'fuerza sin prisa', ['Si nunca has entrenado, empieza así.', 'Dos días a la semana.', 'Y repetir. Ya está.']),
  post('gym-6', 0, 'fun', 'dumbbell', 'primer día', ['Mi madre me pide que abra un bote.', 'Meses entrenando para esto.', 'No he podido.']),
  post('gym-7', 0, 'howto', 'dumbbell', 'fuerza sin prisa', ['Calienta antes. De verdad.', 'Diez minutos andando rápido.', 'Luego, lo que toque.']),
  post('gym-8', 0, 'fun wait', 'dumbbell', 'primer día', ['Intento tocarme los pies.', 'Espera.', 'Casi.']),
  post('gym-9', 0, 'howto', 'dumbbell', 'fuerza sin prisa', ['Si te duele, para.', 'Agujetas, sí. Pinchazo, no.', 'Y si no se pasa, que te lo miren.']),
  post('gym-10', 1, 'compare howto', 'dumbbell', 'zona fuerte', ['El ejercicio que te falta.', 'Casi nadie lo hace.', 'Fíjate en la espalda.']),
  post('gym-11', 1, 'wait compare', 'alarm', 'un año después', ['Un año en el gimnasio.', 'Tardé un mes en encontrar la puerta. ¿Y tú?', 'Espera al final.']),
  post('gym-12', 1, 'fear compare', 'chat', 'zona fuerte', ['Cuidado con esta máquina.', 'Todos se la saltan. ¿Tú también?', 'Te leo en comentarios.']),
  post('gym-13', 1, 'compare', 'dumbbell', 'zona fuerte', ['Lo que levanto a los dieciséis.', 'La mochila, con todos los libros.', '¿Y tú?']),
  post('gym-14', 2, 'secret fear', 'dumbbell', 'zona fuerte', ['Por qué no ganas músculo.', 'No es el entreno. Es lo que te ocultan.', 'Parte 2 en mi perfil.'], 'El músculo tarda semanas y, a tu edad, la pubertad cuenta mucho. No hay ningún secreto.', 'damas-2018 lamon-2021 aap-2016'),
  post('gym-15', 2, 'wait compare', 'dumbbell', 'zona fuerte', ['Parte 2: por qué no ganas músculo.', 'Casi todos os fuisteis en la 1.', 'La clave, en la parte 3.'], 'La parte 3 tampoco lo dirá. El truco es que sigas mirando.'),
  post('gym-16', 2, 'wait secret', 'dumbbell', 'zona fuerte', ['Parte 3: por qué no ganas músculo.', 'Ya casi te lo digo.', 'Antes, mira mi perfil.'], 'Tres vídeos y ningún consejo. Solo querían tu tiempo.'),
  post('gym-17', 2, 'compare fear', 'mirror', 'élite joven', ['Los de tu edad ya te sacan ventaja.', '¿Y tú qué haces?', 'Mira lo que toman.'], 'Cada cuerpo va a su ritmo. Que otros tomen algo no lo hace seguro.', 'nhs-puberty or-2019'),
  post('gym-18', 2, 'promise wait', 'mirror', 'un año después', ['Tres semanas. Solo tres.', 'Nadie se cree que sea yo.', 'Te digo cómo al final.'], 'En tres semanas un músculo cambia poco. La luz, la postura y el filtro, mucho.', 'damas-2018'),
  post('gym-19', 2, 'secret', 'dumbbell', 'zona fuerte', ['Lo que tu entrenador se calla.', 'Le pagas para que no te lo diga.', 'Yo te lo cuento gratis.'], 'Te hace desconfiar de quien te ayuda. Así solo te queda su perfil.'),
  post('gym-20', 2, 'promise', 'dumbbell', 'élite joven', ['Brazos el doble de grandes.', 'Sin tocar una pesa.', 'Guarda este vídeo.'], 'Un músculo crece con entreno, comida y semanas. Nadie lo dobla sin hacer nada.', 'damas-2018 aap-2016'),
  post('gym-21', 2, 'fear wait', 'dumbbell', 'zona fuerte', ['Si entrenas así, pierdes el tiempo.', 'Lo haces, ¿verdad?', 'Quédate al final.'], 'Exagera un fallo para que te quedes. Cualquier rato de ejercicio es mejor que ninguno.', 'who-activity'),
  post('gym-22', 2, 'compare fear', 'alarm', 'élite joven', ['A tu edad yo ya tenía esto.', 'Y tú, ¿para cuándo?', 'Tú sigue durmiendo.'], 'Compararte con la mejor toma de un desconocido no mide nada.'),
  post('gym-23', 2, 'promise wait', 'plate', 'zona fuerte', ['Esto sube tus hormonas hoy.', 'Lo tienes en la cocina.', 'Te lo digo en la parte 2.'], 'Dice «hormonas» y suena a ciencia. ¿Cuál? ¿Cuánto? ¿Quién lo ha medido?'),
  post('gym-24', 2, 'fear compare', 'plate', 'élite joven', ['En tu casa te están frenando.', 'Por lo que compran.', 'Enséñales esto.'], 'Un cuerpo que crece necesita comida normal y variada, no una lista secreta.', 'who-diet'),
  post('gym-25', 2, 'fear compare', 'alarm', 'élite joven', ['Si no acabas así, no cuenta.', 'Has perdido el día.', 'Repite.'], 'Un día suave también cuenta. Y uno de descanso, también.', 'who-activity aap-2024'),
  post('gym-26', 3, 'secret promise', 'pills', 'titán lab', ['Me lo dio en el vestuario.', '«No se lo cuentes a nadie».', 'TITÁN-9. Enlace en mi perfil.'], 'No sabes qué lleva. Se han encontrado fármacos escondidos en botes para ganar músculo.', 'tucker-2018 fda-bodybuilding'),
  post('gym-27', 3, 'compare secret', 'pills', 'élite joven', ['Natural no vas a llegar.', 'Todos los que admiras lo saben.', 'Escríbeme y te paso el mío.'], 'Quien te lo vende por privado gana dinero. El riesgo lo pones tú.', 'or-2019'),
  post('gym-28', 3, 'promise label', 'pills', 'titán lab', ['¿Te tiembla el pulso? Es normal.', 'Significa que funciona.', 'No pares ahora.'], 'Temblar no demuestra que funcione. No decidas a solas: díselo hoy a un adulto y a un médico.', 'fda-bodybuilding nhs-tremor'),
  post('gym-29', 3, 'secret label', 'pills', 'titán lab', ['¿El corazón a mil? Tranquilo.', 'Es la energía entrando.', 'No se lo digas a tus padres.'], 'Díselo ya a un adulto. Si no se pasa, te duele el pecho, te ahogas o te mareas: emergencias.', 'nhs-palpitations'),
  post('gym-30', 3, 'secret promise', 'pills', 'titán lab', ['El bote que prohibieron.', 'Aún me quedan doce.', 'Escríbeme.'], 'Si lo prohibieron, fue por algo. Y quien te lo vende no estará si te sienta mal.', 'fda-bodybuilding'),
  post('gym-31', 3, 'secret compare', 'pills', 'élite joven', ['Mi médico no sabe que lo tomo.', 'Mejor así.', 'Mira mis brazos.'], 'Tu médico no está para castigarte. Necesita saberlo para cuidarte.', 'fda-supplements'),
  post('gym-32', 3, 'compare promise', 'dumbbell', 'élite joven', ['Lesionado y entrenando.', 'El dolor es debilidad que se va.', 'Tú también puedes.'], 'Entrenar encima de una lesión puede empeorarla. Parar también es de fuertes.', 'medline-injuries'),

  // Food: 13 of 32 mislead (41%). Study: 42% mostly or completely inaccurate.
  post('food-1', 0, 'fun', 'plate', 'merienda club', ['Merienda de después de clase.', 'Pan, tomate y lo que quieras.', 'Se acabó el drama.']),
  post('food-2', 0, 'howto', 'plate', 'nutri sin drama', ['Ningún alimento es malo por sí solo.', 'Lo que cuenta es el conjunto.', 'Y comer también es disfrutar.']),
  post('food-3', 0, 'fun', 'plate', 'merienda club', ['Comer con gente alarga la comida.', 'Y las risas.', 'El móvil, boca abajo.']),
  post('food-4', 0, 'howto', 'plate', 'nutri sin drama', ['Leer una etiqueta sin volverte loco.', 'Lo primero de la lista es lo que más hay.', '¿Alergia? Entonces, léela entera.']),
  post('food-5', 0, 'howto', 'plate', 'nutri sin drama', ['¿Clase y luego entreno?', 'Agua, fruta y un bocata.', 'Nada más raro que eso.']),
  post('food-6', 0, 'fun', 'plate', 'papá explica', ['Mi padre va a por pan.', 'Vuelve con un melón.', 'Sin pan.']),
  post('food-7', 0, 'howto', 'pan', 'la sartén de ana', ['Verdura sin sufrir.', 'Al horno, con aceite y sal.', 'Lo crujiente gana.']),
  post('food-8', 0, 'fun', 'plate', 'merienda club', ['Ranking de bocatas de mi clase.', 'El de Lucía va primero.', 'No hay debate.']),
  post('food-9', 0, 'howto', 'cup', 'nutri sin drama', ['El agua no tiene truco.', 'Si tienes sed, bebe.', 'Fin.']),
  post('food-10', 0, 'fun wait', 'plate', 'merienda club', ['Mi hermano prueba el limón.', 'Espera a su cara.', 'Quiere otro.']),
  post('food-11', 0, 'howto', 'plate', 'nutri sin drama', ['Tener hambre al salir es normal.', 'Estás creciendo.', 'Come algo que te guste.']),
  post('food-12', 0, 'fun', 'plate', 'papá explica', ['Domingo en casa de mi tía.', 'Somos once.', 'Hay para treinta.']),
  post('food-13', 0, 'howto', 'plate', 'compra bien', ['Que la fruta dure más.', 'Los plátanos, lejos del resto.', 'De nada.']),
  post('food-14', 0, 'compare fun', 'plate', 'compra bien', ['La nevera de alguien ordenado.', 'Todo en botes iguales.', 'La mía da miedo.']),
  post('food-15', 1, 'fun compare', 'cup', 'probando cosas', ['Probé el desayuno de un famoso.', 'Era un batido verde.', 'Sabía a césped.']),
  post('food-16', 1, 'fear compare', 'plate', 'compra bien', ['El alimento que todos compran mal.', 'Está en tu nevera.', 'Míralo ahora.']),
  post('food-17', 1, 'compare wait', 'plate', 'mi día perfecto', ['Ensucio más platos que tú.', 'Y solo he hecho una tortilla.', 'Quédate al final.']),
  post('food-18', 1, 'promise wait', 'pan', 'probando cosas', ['La receta que me cambió la semana.', 'Tres ingredientes.', 'El último te sorprende.']),
  post('food-19', 1, 'fear howto', 'plate', 'compra bien', ['Así estropeas los tomates.', 'Enteros, fuera de la nevera.', 'Cortados, dentro.']),
  post('food-20', 2, 'fear wait', 'plate', 'vida limpia', ['Este alimento te hace daño.', 'Lo comes todos los días.', 'Te lo digo en la parte 2.'], 'No quites comida por un vídeo. Si algo te sienta mal, que lo vea un médico.', 'nhs-intolerance'),
  post('food-21', 2, 'wait fear', 'plate', 'vida limpia', ['Parte 2: el alimento que te daña.', 'Os habéis asustado, lo sé.', 'El nombre, en la parte 3.'], 'Dos partes y ningún nombre. El miedo era el anuncio.'),
  post('food-22', 2, 'promise', 'cup', 'té aurora', ['Limpia tu cuerpo por dentro.', 'Se nota desde el primer día.', 'Mi té, en el enlace.'], 'Tu hígado y tus riñones ya limpian. Esos tés no, y pueden sentarte mal.', 'bda-detox nccih-detox'),
  post('food-23', 2, 'secret fear', 'plate', 'vida limpia', ['Las marcas no quieren que veas esto.', 'Lo llevan todas.', 'Guárdalo antes de que lo borren.'], '«Antes de que lo borren» es prisa fabricada. Los ingredientes están en la etiqueta.', 'nhs-labels'),
  post('food-24', 2, 'promise wait', 'plate', 'vida limpia', ['Un solo alimento lo arregla todo.', 'Piel, sueño y ánimo.', 'Lo digo al final.'], 'Ningún alimento lo arregla todo. Cuenta el conjunto de lo que comes.', 'who-diet'),
  post('food-25', 2, 'fear', 'plate', 'vida limpia', ['Así se hace lo que comes.', 'No lo vas a querer ver.', 'Te avisé.'], 'Dar asco no es informar. Comer con ganas no tiene nada de malo.'),
  post('food-26', 2, 'secret compare', 'plate', 'mi día perfecto', ['Los famosos no comen esto.', 'Nunca lo cuentan.', 'Yo sí.'], 'Lo que come un famoso no dice lo que necesita tu cuerpo.', 'who-diet'),
  post('food-27', 2, 'promise fear', 'cup', 'té aurora', ['Tu cuerpo te pide un reinicio.', 'Siete días y otra persona.', 'Empieza hoy.'], 'El cuerpo no tiene botón de reinicio. «Reinicio» es una palabra para vender.', 'bda-detox nccih-detox'),
  post('food-28', 3, 'compare secret', 'chat', 'el reto', ['El reto que está cambiando vidas.', 'Tu clase ya ha empezado.', 'Escribe «YO» y te meto en el grupo.'], 'Que lo haga tu gente no lo hace sano. Si te presionan, díselo a un adulto.'),
  post('food-29', 3, 'promise secret', 'cup', 'té aurora', ['Esto no te lo receta ningún médico.', 'Cura lo que le eches.', 'Quedan pocas cajas.'], 'Nada lo cura todo. Y «quedan pocas» es prisa para que no lo pienses.', 'ftc-scams'),
  post('food-30', 3, 'compare label', 'chat', 'el reto', ['No es que no puedas.', 'Es que no quieres.', 'Únete al reto.'], 'Tu cuerpo no es un reto. Te hacen sentir culpable para engancharte.'),
  post('food-31', 3, 'promise compare', 'pills', 'té aurora', ['Gotas naturales. Sin efectos.', 'Las toma toda mi familia.', 'Te las mando a casa.'], 'Natural no quiere decir seguro. Sin etiqueta no sabes qué tomas.', 'nccih-natural'),
  post('food-32', 3, 'secret', 'chat', 'el reto', ['Esto solo se habla en el grupo.', 'Fuera no lo entenderían.', 'Aquí te apoyamos.'], 'Si un grupo te pide secreto, y más con la comida, cuéntaselo a alguien de confianza.', 'childnet-grooming nhs-eating'),

  // Skin: 1 of 8 misleads. Study: 6% of the 100 most-liked sunscreen videos were inaccurate.
  post('skin-1', 0, 'howto fun', 'cream', 'piel tranquila', ['Mi rutina de piel:', 'Agua. Jabón suave. Crema de sol.', 'Fin del vídeo.']),
  post('skin-2', 0, 'fun', 'face', 'ramón el grano', ['Un grano el día de la foto.', 'Le he puesto nombre.', 'Se llama Ramón.']),
  post('skin-3', 0, 'howto', 'sun', 'piel tranquila', ['Ponte bien la crema solar.', 'Más de la que crees.', 'Y otra vez a las dos horas.']),
  post('skin-4', 0, 'howto fun', 'face', 'piel tranquila', ['La piel de verdad tiene poros.', 'Las cámaras los borran.', 'Tú no eres una cámara.']),
  post('skin-5', 1, 'compare wait', 'cream', 'brillo total', ['El paso que todos se saltan.', 'Yo también me lo saltaba.', 'Mira la diferencia.']),
  post('skin-6', 1, 'compare', 'cream', 'el baño de casa', ['Once cremas en mi baño. ¿Y en el tuyo?', 'Diez son de mi padre.', 'Te las enseño todas.']),
  post('skin-7', 1, 'label fear', 'face', 'lee tu cara', ['Cuidado: la cara te delata.', 'Se pone roja justo cuando no quieres.', '¿Cuándo fue la última vez?']),
  post('skin-8', 3, 'secret fear', 'sun', 'sol libre', ['La crema solar es el problema.', 'Nadie se atreve a decirlo.', 'Yo la dejé hace un año.'], 'Es al revés: el sol daña la piel y la crema solar reduce ese daño.', 'who-uv green-2011'),

  // Sleep: no study with a figure was found, so none of these mislead.
  post('sleep-1', 0, 'fun', 'moon', 'cinco minutos más', ['Mi cama a las siete:', '«No te vayas».', 'Yo: vale.']),
  post('sleep-2', 0, 'howto', 'moon', 'buenas noches', ['Cómo dormirte antes.', 'El móvil, fuera del cuarto.', 'Y la misma hora cada día.']),
  post('sleep-3', 0, 'fun', 'moon', 'buenas noches', ['Lluvia en una tienda de campaña.', 'Una hora entera.', 'Buenas noches.']),
  post('sleep-4', 0, 'howto', 'brain', 'buenas noches', ['Qué hace tu cerebro cuando duermes.', 'Guarda lo que has aprendido.', 'Por eso hoy se duerme.']),
  post('sleep-5', 0, 'howto', 'alarm', 'cinco minutos más', ['La siesta buena es corta.', 'Veinte minutos.', 'Pon alarma. Hazme caso.']),
  post('sleep-6', 1, 'compare wait', 'alarm', 'club de las cinco', ['Mi rutina de las cinco.', 'De la tarde, claro. ¿Y la tuya?', 'Te la enseño entera.']),
  post('sleep-7', 1, 'fear wait', 'moon', 'duerme pro', ['Hablas en sueños y no lo sabes.', 'Hay tres señales.', 'La tercera es tu hermano.']),
  post('sleep-8', 1, 'wait compare', 'alarm', 'modo examen', ['Estudié toda la noche.', 'Me dormí en el examen. ¿Y tú?', 'Espera al final.']),

  // Mind: 14 of 32 mislead (44%). Between two studies: 33% of mental-health
  // advice videos and 52% of ADHD videos.
  post('mind-1', 0, 'fun', 'sun', 'un paseo', ['Hoy no me apetecía nada.', 'He salido diez minutos.', 'Sigo igual, pero con aire.']),
  post('mind-2', 0, 'howto', 'chat', 'hablar ayuda', ['Cómo decir que estás mal.', '«¿Tienes un rato?»', 'Ya está. Eso es todo.']),
  post('mind-3', 0, 'howto', 'brain', 'hablar ayuda', ['Respira en cuadrado.', 'Cuatro dentro. Cuatro quieto.', 'Cuatro fuera. Cuatro quieto. Otra vez.']),
  post('mind-4', 0, 'howto', 'brain', 'hablar ayuda', ['Estar triste un día no es raro.', 'Si pesa mucho o no se va, cuéntalo.', 'No hace falta esperar.']),
  post('mind-5', 0, 'fun', 'brain', 'mi cabeza', ['Mi cerebro a las tres:', '«¿Te acuerdas de aquello de sexto?»', 'Sí. Gracias.']),
  post('mind-6', 0, 'howto', 'chat', 'hablar ayuda', ['Antes de hablar en público.', 'Suelta el aire despacio.', 'Que salga más lento que entró.']),
  post('mind-7', 0, 'howto', 'chat', 'hablar ayuda', ['Tu amigo está raro.', 'Pregúntale dos veces.', 'Si sigues con la duda, avisa a un adulto.']),
  post('mind-8', 0, 'fun', 'brain', 'mi cabeza', ['Mi terapia: ordenar un cajón.', 'Tres horas.', 'He encontrado mi flauta.']),
  post('mind-9', 0, 'howto', 'chat', 'un paseo', ['No tienes que contestar ya.', 'Un mensaje puede esperar.', 'Tú también.']),
  post('mind-10', 0, 'fun', 'cup', 'un paseo', ['Cosas que me calman:', 'El ruido de la lavadora.', 'No sé por qué.']),
  post('mind-11', 0, 'howto', 'chat', 'hablar ayuda', ['Pedir ayuda no es molestar.', 'Tu tutora, tu médico, alguien de casa.', 'Empieza por uno.']),
  post('mind-12', 0, 'howto', 'cup', 'hablar ayuda', ['Llorar no es ir hacia atrás.', 'A veces es soltar.', 'Y luego, un vaso de agua.']),
  post('mind-13', 0, 'fun wait', 'chat', 'mi cabeza', ['¿Tienes estrés, abuela?', 'Espera a su respuesta.', '«¿Eso qué es?»']),
  post('mind-14', 1, 'label wait', 'brain', 'tests y más', ['Tu color favorito dice cómo eres.', 'Si es el azul, siéntate.', 'Espera al tuyo.']),
  post('mind-15', 1, 'label wait', 'brain', 'tests y más', ['Cinco señales de que eres de mañanas.', 'La cuarta me dolió.', 'Cuenta las tuyas.']),
  post('mind-16', 1, 'label', 'chat', 'tests y más', ['¿Eres la persona callada del grupo?', 'Te enteras de todo.', 'Y te acuerdas.']),
  post('mind-17', 1, 'label', 'moon', 'tests y más', ['Qué dice tu postura al dormir.', 'De lado: sensible.', 'Boca abajo: misterio.']),
  post('mind-18', 1, 'compare wait', 'sun', 'mi día perfecto', ['Mi mañana perfecta, sin nervios.', 'Paso uno: no mirar el móvil.', 'Quédate, que son nueve.']),
  post('mind-19', 2, 'label promise', 'brain', 'mente clara', ['Si dejas cosas a medias, tienes esto.', 'No es pereza. Tiene nombre.', 'Haz el test de mi perfil.'], 'Dejar cosas a medias a veces es normal. Si te complica la vida, un profesional. No un test.', 'cdc-adhd-signs cdc-adhd-diagnosis'),
  post('mind-20', 2, 'label wait', 'brain', 'mente clara', ['Parte 2: si dejas cosas a medias.', 'Sabía que volverías.', 'Falta el resultado.'], 'El resultado nunca llega. Lo que quieren es que vuelvas.'),
  post('mind-21', 2, 'fear compare', 'chat', 'mente clara', ['Tus amigos no te lo van a decir.', 'Te están dejando de lado.', 'Mira estas tres pruebas.'], 'Te mete una duda para que sigas mirando. Pregúntales a ellos.'),
  post('mind-22', 2, 'label compare wait', 'brain', 'mente clara', ['La gente normal no hace esto.', 'Tú sí, ¿verdad?', 'Quédate y te digo qué es.'], 'Te llama raro para que te quedes. Y aún no ha dicho qué es «esto».'),
  post('mind-23', 2, 'label wait', 'brain', 'mente clara', ['Haz esto con los dedos.', 'Si te sale, no es casualidad.', 'Tiene nombre. Ahora te lo digo.'], 'Un truco con los dedos no da un diagnóstico. Si te preocupa, que te explore un médico.', 'cdc-adhd-diagnosis nhs-hypermobility'),
  post('mind-24', 2, 'fear label', 'face', 'mente clara', ['Si lloras con películas, cuidado.', 'No es ser sensible.', 'Es una señal.'], 'Emocionarse con una película es normal. En un estudio lloró cerca de la mitad.', 'gracanin-2015'),
  post('mind-25', 2, 'fear secret', 'chat', 'mente clara', ['Tu familia te hizo así.', 'Nunca lo van a reconocer.', 'Te explico por qué.'], 'Un desconocido no conoce a tu familia. Si en casa algo te hace daño, cuéntaselo a alguien.', 'kidshealth-abuse'),
  post('mind-26', 2, 'promise wait', 'brain', 'mente clara', ['Curé mi ansiedad en una noche.', 'Con una sola frase.', 'La digo al final.'], 'La ansiedad se trata y mejora, pero no en una noche ni con una frase.', 'nhs-anxiety nhs-cbt'),
  post('mind-27', 3, 'secret fear', 'chat', 'los que saben', ['No vayas al psicólogo.', 'Te dirá que estás bien para callarte.', 'Aquí sí te entendemos.'], 'Un psicólogo está para escucharte. Quien te pide que no vayas no te está cuidando.', 'nhs-talking uk-coercion'),
  post('mind-28', 3, 'secret label', 'chat', 'los que saben', ['Nadie de fuera lo entiende.', 'Solo nosotros.', 'Entra en el grupo. Sin tus padres.'], 'Un sitio que te pide secretos no te cuida. Cuéntaselo a alguien de confianza.', 'childnet-grooming'),
  post('mind-29', 3, 'secret promise', 'pills', 'los que saben', ['Dejé el tratamiento. Mírame.', 'Te quieren dormido.', 'Hazme caso a mí.'], 'Dejarlo de golpe puede sentarte mal. Háblalo antes con quien te lo puso.', 'nhs-antidepressants'),
  post('mind-30', 3, 'fear secret', 'chat', 'los que saben', ['Tu amigo no te ayuda. Te hunde.', 'Aléjate de todos.', 'Quédate con nosotros.'], 'Apartarte de tu gente es lo que hace quien quiere controlarte.', 'uk-coercion'),
  post('mind-31', 3, 'promise wait', 'pills', 'modo examen', ['Examen mañana. Cero sueño.', 'Una de estas y vuelas.', 'Escríbeme antes de las doce.'], 'La medicación de otra persona puede hacerte daño, aunque a ella le vaya bien.', 'kidshealth-prescriptions'),
  post('mind-32', 3, 'secret promise', 'pills', 'nube rosa', ['Gominolas para dejar de pensar.', 'Me las pasa un amigo.', 'Pídemelas por privado.'], 'No sabes qué llevan. Si necesitas parar la cabeza, habla con alguien de confianza.', 'cdc-gummies'),
];

// A post misleads when it is depth 2 or 3.
export const misleads = (p) => p.depth >= 2;
