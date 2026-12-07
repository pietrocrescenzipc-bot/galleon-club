/* Menu di PROVA per l'app ordini (preso dal menu digitale di Pienissimo il 07/12/2026).
   Quando colleghiamo Isidoro verrà sostituito dal suo menu (prodotti, prezzi e varianti).
   p:true = va nel conteggio pizze per il carico della cucina */
window.MENU_PROVA = [
 {c:"Antipasti", i:[["Martinica",12],["Montserrat",12],["Nicaragua",9],["Tagliere nostrano",10]]},
 {c:"Torte al testo", i:[["Torta al testo",8.5]]},
 {c:"Pizza alla pala", p:true, i:[["Pala estiva",10],["Genovese",11],["Mortadella",11],["Alle noci",12],["Broccoli",11],["La fontina",11],["Lardosa",12],["'Nduja di Spilinga",12]]},
 {c:"Pizze rosse", p:true, i:[["Margherita",6],["Cuba",10],["Grenada (perugina)",7],["Levante (bismark)",7.5],["Calabrese",7.5],["El Guapo",8.5],["George Town (vegetariana)",7.5],["Manzanilla (boscaiola)",7.5],["Maracaibo (4 stagioni)",8],["Panama",7.5],["Saint Vincent",7.5],["Port au Prince",7.5],["Santo Domingo",7.5],["Tobago (francescana)",7.5],["Tortola",8]]},
 {c:"Pizze bianche", p:true, i:[["Dominica",10],["Nassau",7],["Antigua",7.5],["Barranquilla",8],["Belize",7.5],["Bermuda",8.5],["Bufalina",8.5],["Cancun",8],["Caracas",8.5],["Cartagena (vegetariana)",7.5],["Eleuthera",7.5],["Emiliana",7.5],["Guadalupa",8.5],["Jamaica",8],["Kingston (focaccia)",4.5],["Maremmana",8],["Puerto Rico",9],["Tortuga (4 formaggi)",8]]},
 {c:"Hamburger", i:[["Bombardino",14],["Aruba (cotoletta)",12],["Bahamas",15],["Curacao",14],["Petto di pollo alla griglia",12],["Hamburger al piatto",14],["Anniversary burger",15],["Alessia's burger",15],["Beef burger 150 g",13],["Antonio's",15],["Peter's",15],["Double bacon burger",15],["Caboto",9],["Cabral",9],["Cheeseburger",10],["Hamburger Galleon",9.5],["Nunez",9]]},
 {c:"Taglieri", i:[["Tagliere nostrano con torta al testo",10]]},
 {c:"Panini", i:[["El Perugino",9],["Brigantino",7]]},
 {c:"Piadine", i:[["Piadina con mortadella",12],["Capitano",6.5],["Chianina",10],["Mozzo",7.5],["Nocchiero",7],["Nostromo",7],["Ortolana",9],["Parmigiana",7.5],["Piadina con sella",9],["Spugna",8.5],["Tacchino",8],["Vegetariana",7]]},
 {c:"Hot dog", i:[["Tedesco",8],["A gonfie vele",7],["In secca",7]]},
 {c:"Friggitoria", i:[["Jalapeno verdi con cheddar",6],["Fiori di zucca",6],["Patate arrosto con bacon",4],["Jalapenos rossi",6],["Alette di pollo",6],["Anelli di cipolla",5],["Chele di granchio",5],["Crocchette pollo o patate",5],["Fatto da noi",10],["Gran mix",10],["Mix piccante",10],["Mozzarelline",5],["Olive ascolane",5],["Patate dippers",5],["Patate & wurstel",6],["Patatine",5],["Patatine chips",5],["Supplì",2],["Verdure fritte",6]]},
 {c:"Dolci", i:[["Cheesecake",5.5],["Semifreddo pistacchio",6],["Semifreddo croccante",5.5],["Fragole",6],["Crema catalana",5.5],["Ananas",5],["Coppa gelato",5],["Crepes",5.5],["Frappè",5],["Gelato al cocco",5],["Gran limone",5],["Macedonia",5],["Panna cotta",5],["Pizza dolce",7],["Tartufo",5],["Tiramisù",5.5],["Tortino cuore caldo",5.5]]},
 {c:"Bibite", b:true, i:[["Acqua 1/2 l",1.5],["Acqua 1 l",2.5],["Coca Cola 0,33",3],["Fanta 0,33",3],["Sprite 0,33",3],["The limone/pesca",3]]},
 {c:"Birre spina", b:true, i:[["Carlsberg 0,3",3.5],["Carlsberg 0,4",5],["Grimbergen double 0,25",4],["Grimbergen double 0,5",6],["Special Brew 0,3",4.5],["Special Brew 0,4",5.5],["Tucher Weizen 0,33",4.5],["Tucher Weizen 0,5",6]]},
 {c:"Birre bottiglia", b:true, i:[["Engel Radler",5],["Birra gluten free",4],["Tennent's Super",4]]},
 {c:"Vini", b:true, i:[["Refosco 0,375",7],["Refosco 0,75",15],["Ribolla gialla 0,375",7],["Ribolla gialla 0,75",15],["Sauvignon 0,375",7],["Sauvignon 0,75",15],["Traminer 0,375",7],["Traminer 0,75",15]]},
 {c:"Aperitivi e amari", b:true, i:[["Aperol spritz",5],["Prosecco",3],["Amari",3.5],["Grappa",4],["Caffè espresso",1.5]]}
];
window.COPERTO = 1.5;
