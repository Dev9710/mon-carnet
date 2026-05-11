import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  RESTAURANTS: 'carnet_restaurants',
  DISCOVERIES: 'carnet_discoveries',
  CATEGORIES: 'carnet_categories',
};

export async function loadData() {
  try {
    const [restaurants, discoveries, categories] = await Promise.all([
      AsyncStorage.getItem(KEYS.RESTAURANTS),
      AsyncStorage.getItem(KEYS.DISCOVERIES),
      AsyncStorage.getItem(KEYS.CATEGORIES),
    ]);
    return {
      restaurants: restaurants ? JSON.parse(restaurants) : null,
      discoveries: discoveries ? JSON.parse(discoveries) : null,
      categories: categories ? JSON.parse(categories) : null,
    };
  } catch (e) {
    console.warn('[storage] loadData failed:', e);
    return { restaurants: null, discoveries: null, categories: null };
  }
}

export async function saveRestaurants(data) {
  try {
    await AsyncStorage.setItem(KEYS.RESTAURANTS, JSON.stringify(data));
  } catch (e) {
    console.warn('[storage] saveRestaurants failed:', e);
  }
}

export async function saveDiscoveries(data) {
  try {
    await AsyncStorage.setItem(KEYS.DISCOVERIES, JSON.stringify(data));
  } catch (e) {
    console.warn('[storage] saveDiscoveries failed:', e);
  }
}

export async function saveCategories(data) {
  try {
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(data));
  } catch (e) {
    console.warn('[storage] saveCategories failed:', e);
  }
}
