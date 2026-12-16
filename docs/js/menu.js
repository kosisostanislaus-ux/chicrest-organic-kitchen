// Menu, prices (GBP) and business settings. Shared by the website and the server.
// To change a price, edit it here and restart the server.
(function (root) {
  const MENU = {
    settings: {
      brand: 'Chicrest Organic Kitchen',
      company: 'CHICREST EMPIRE LTD',
      companyNo: '17435313',
      address: '170 Clowes Street, Salford, Manchester',
      phone: '07838637293',
      whatsapp: '447838637293',
      instagram: 'chicrestorganickitchen',
      deliveryFee: 0, // set a flat delivery fee in pounds, e.g. 5. 0 hides the line.
      // Opening hours, UK time (24-hour clock). Use null for a day you are closed.
      hours: {
        mon: ['10:00', '20:00'], tue: ['10:00', '20:00'], wed: ['10:00', '20:00'], thu: ['10:00', '20:00'],
        fri: ['10:00', '20:00'], sat: ['10:00', '20:00'], sun: ['10:00', '20:00'],
      },
      bank: { name: 'Monzo Bank', accountName: 'Chicrestempire', sortCode: '04-00-05', accountNo: '34995590' },
    },
    categories: [
      { id: 'rice', name: 'Rice Dishes', icon: 'rice' },
      { id: 'soups', name: 'Soups', icon: 'soup' },
      { id: 'grills', name: 'Grills & Pepper Soup', icon: 'fish' },
      { id: 'local', name: 'Native Specials', icon: 'leaf' },
      { id: 'breakfast', name: 'Beans, Yam & Breakfast', icon: 'bowl' },
      { id: 'drinks', name: 'Drinks', icon: 'cup' },
    ],
    items: [
      { id: 'jollof-rice', cat: 'rice', name: 'Jollof Rice', price: 20, desc: 'Smoky party jollof.', img: 'img/jollof-plantain.jpg', popular: true },
      { id: 'fried-rice', cat: 'rice', name: 'Fried Rice', price: 20, desc: 'Nigerian fried rice with mixed veg.', img: 'img/chicken-fried-rice.jpg', popular: true },
      { id: 'coconut-rice', cat: 'rice', name: 'Coconut Rice', price: 20, desc: 'Rice cooked in fresh coconut milk.', img: 'img/menu/coconut-rice.jpg' },
      { id: 'veg-sauce-rice', cat: 'rice', name: 'Vegetable Sauce & White Rice', price: 20, desc: 'White rice with vegetable sauce.', img: 'img/menu/veg-sauce-rice.jpg' },

      { id: 'egusi', cat: 'soups', name: 'Egusi Soup', price: 18, desc: 'Melon seed soup.', popular: true, img: 'img/menu/egusi.jpg' },
      { id: 'oha', cat: 'soups', name: 'Oha Soup', price: 20, desc: 'Traditional oha leaf soup.', img: 'img/menu/oha.jpg' },
      { id: 'bitter-leaf', cat: 'soups', name: 'Bitter Leaf Soup', price: 20, desc: 'Ofe onugbu.', img: 'img/menu/bitter-leaf.jpg' },
      { id: 'okro', cat: 'soups', name: 'Okro Soup', price: 20, desc: 'Fresh okro soup.', img: 'img/menu/okro.jpg' },
      { id: 'afang', cat: 'soups', name: 'Afang Soup', price: 20, desc: 'Afang and waterleaf soup.', img: 'img/menu/afang.jpg' },

      { id: 'grilled-tilapia', cat: 'grills', name: 'Grilled Tilapia', price: 30, desc: 'Tilapia, grilled and spiced.', popular: true, img: 'img/menu/grilled-tilapia.jpg' },
      { id: 'grilled-catfish', cat: 'grills', name: 'Grilled Catfish', price: 30, desc: 'Catfish, grilled and spiced.', img: 'img/menu/grilled-catfish.jpg' },
      { id: 'catfish-pepper-soup', cat: 'grills', name: 'Catfish Pepper Soup', price: 20, desc: 'Hot, spicy catfish pepper soup.', img: 'img/menu/catfish-pepper-soup.jpg' },
      { id: 'assorted-pepper-soup', cat: 'grills', name: 'Assorted Meat Pepper Soup', price: 20, desc: 'Pepper soup with assorted meat.', img: 'img/menu/assorted-pepper-soup.jpg' },
      { id: 'asun', cat: 'grills', name: 'Asun', price: 18, desc: 'Spicy grilled goat meat.', popular: true, img: 'img/menu/asun.jpg' },
      { id: 'pepper-sauce', cat: 'grills', name: 'Pepper Sauce', price: 15, desc: 'Our house pepper sauce.', img: 'img/menu/pepper-sauce.jpg' },

      { id: 'abacha', cat: 'local', name: 'Abacha', price: 20, desc: 'African salad with fish and garden egg.', img: 'img/abacha.jpg', popular: true },
      { id: 'okpa', cat: 'local', name: 'Okpa', price: 20, desc: 'Steamed bambara nut pudding.', img: 'img/menu/okpa.jpg' },
      { id: 'boli-plantain', cat: 'local', name: 'Boli & Plantain', price: 20, desc: 'Roasted plantain.', img: 'img/menu/boli-plantain.jpg' },
      { id: 'moimoi', cat: 'local', name: 'Moimoi', price: 15, desc: 'Steamed bean pudding.', img: 'img/menu/moimoi.jpg' },

      { id: 'akara-akamu', cat: 'breakfast', name: 'Akara & Akamu', price: 15, desc: 'Bean cakes with pap.', img: 'img/menu/akara-akamu.jpg' },
      { id: 'beans', cat: 'breakfast', name: 'Beans', price: 15, desc: 'Stewed beans.', img: 'img/menu/beans.jpg' },
      { id: 'yam-porridge', cat: 'breakfast', name: 'Yam Porridge', price: 18, desc: 'Asaro, yam pottage.', img: 'img/menu/yam-porridge.jpg' },
      { id: 'fried-yam', cat: 'breakfast', name: 'Fried Yam & Sauce', price: 15, desc: 'Fried yam with sauce.', img: 'img/menu/fried-yam.jpg' },

      { id: 'coke', cat: 'drinks', name: 'Coke', price: 4, desc: 'Bottled soft drink.', img: 'img/menu/coke.jpg' },
      { id: 'fanta', cat: 'drinks', name: 'Fanta', price: 4, desc: 'Bottled soft drink.', img: 'img/menu/fanta.jpg' },
      { id: 'water', cat: 'drinks', name: 'Water', price: 2, desc: 'Bottled water.', img: 'img/menu/water.jpg' },
    ],
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = MENU;
  else root.MENU = MENU;
})(this);
