// Icon mapping utility for menu items
export const getFoodIcon = (itemName: string, category: string): string => {
  const name = itemName.toLowerCase();
  const cat = category.toLowerCase();
  
  // Specific item name matches (highest priority)
  if (name.includes('pizza') || name.includes('margherita')) return '🍕';
  if (name.includes('burger') || name.includes('sandwich')) return '🍔';
  if (name.includes('fries') || name.includes('chips')) return '🍟';
  if (name.includes('wings') || name.includes('chicken wing')) return '🍗';
  if (name.includes('salad') || name.includes('caesar')) return '🥗';
  if (name.includes('naan') || name.includes('bread') || name.includes('roti')) return '🫓';
  if (name.includes('rice') || name.includes('biryani') || name.includes('fried rice')) return '🍚';
  if (name.includes('pasta') || name.includes('spaghetti') || name.includes('noodles')) return '🍝';
  if (name.includes('soup')) return '🍲';
  if (name.includes('taco') || name.includes('burrito')) return '🌮';
  if (name.includes('hot dog') || name.includes('hotdog')) return '🌭';
  if (name.includes('donut') || name.includes('doughnut')) return '🍩';
  if (name.includes('cake') || name.includes('pastry')) return '🍰';
  if (name.includes('ice cream') || name.includes('icecream')) return '🍦';
  if (name.includes('cookie') || name.includes('biscuit')) return '🍪';
  if (name.includes('coffee') || name.includes('espresso') || name.includes('latte')) return '☕';
  if (name.includes('tea') || name.includes('chai')) return '🍵';
  if (name.includes('juice') || name.includes('smoothie')) return '🧃';
  if (name.includes('water') || name.includes('mineral')) return '💧';
  if (name.includes('wine')) return '🍷';
  if (name.includes('beer')) return '🍺';
  if (name.includes('cocktail') || name.includes('martini')) return '🍸';
  if (name.includes('soda') || name.includes('cola') || name.includes('pepsi') || name.includes('coke')) return '🥤';
  if (name.includes('milkshake') || name.includes('shake')) return '🥤';
  
  // Indian/Asian specific items
  if (name.includes('dosa') || name.includes('idli') || name.includes('uttapam')) return '🥞';
  if (name.includes('curry') || name.includes('dal') || name.includes('sabzi')) return '🍛';
  if (name.includes('tandoori') || name.includes('tikka') || name.includes('kebab')) return '🍢';
  if (name.includes('samosa') || name.includes('pakora')) return '🥟';
  if (name.includes('raita') || name.includes('yogurt') || name.includes('curd')) return '🥛';
  if (name.includes('lassi')) return '🥤';
  if (name.includes('kulfi') || name.includes('rabri')) return '🍦';
  if (name.includes('gulab jamun') || name.includes('rasmalai')) return '🍮';
  
  // Category-based fallbacks (lower priority)
  if (cat.includes('burger') || cat.includes('sandwich')) return '🍔';
  if (cat.includes('pizza')) return '🍕';
  if (cat.includes('appetizer') || cat.includes('starter')) return '🍤';
  if (cat.includes('main') || cat.includes('entree')) return '🍽️';
  if (cat.includes('side') || cat.includes('snack')) return '🍟';
  if (cat.includes('salad') || cat.includes('healthy')) return '🥗';
  if (cat.includes('dessert') || cat.includes('sweet')) return '🍰';
  if (cat.includes('beverage') || cat.includes('drink')) return '🥤';
  if (cat.includes('coffee')) return '☕';
  if (cat.includes('tea')) return '🍵';
  if (cat.includes('alcohol') || cat.includes('bar')) return '🍻';
  if (cat.includes('breakfast')) return '🥞';
  if (cat.includes('soup')) return '🍲';
  if (cat.includes('bread')) return '🫓';
  if (cat.includes('rice') || cat.includes('grain')) return '🍚';
  if (cat.includes('pasta') || cat.includes('noodle')) return '🍝';
  if (cat.includes('seafood') || cat.includes('fish')) return '🐟';
  if (cat.includes('meat') || cat.includes('chicken') || cat.includes('beef')) return '🍖';
  if (cat.includes('vegetarian') || cat.includes('vegan')) return '🥬';
  if (cat.includes('indian') || cat.includes('asian')) return '🍛';
  if (cat.includes('chinese')) return '🥢';
  if (cat.includes('italian')) return '🍝';
  if (cat.includes('mexican')) return '🌮';
  if (cat.includes('american')) return '🍔';
  if (cat.includes('continental')) return '🍽️';
  
  // Default fallback
  return '🍽️';
};