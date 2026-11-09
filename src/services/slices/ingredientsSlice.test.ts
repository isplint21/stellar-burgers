jest.mock('../../utils/burger-api', () => ({
  getIngredientsApi: jest.fn(),
}));

import { ingredientsReducer, fetchIngredients, initialState } from './ingredientsSlice';

import type { TIngredient } from '../../utils/types';

describe('Тестирование редьюсера ingredientsSlice', () => {
  const mockData: TIngredient[] = [
    {
      _id: '1',
      name: 'Булка',
      type: 'bun',
      price: 100,
      proteins: 10,
      fat: 10,
      carbohydrates: 10,
      calories: 100,
      image: 'img',
      image_mobile: 'img',
      image_large: 'img',
    },
  ];
  it('должен вернуть начальное состояние при вызове с неизвестным экшеном', () => {
    const result = ingredientsReducer(undefined, { type: 'UNKNOWN' });

    expect(result).toEqual(initialState);
  });
  it('должен устанавливать isLoading = true при вызове fetchIngredients.pending', () => {
    const action = fetchIngredients.pending('requestId');
    // ✅ Правильно (объект):
const result = ingredientsReducer({ ...initialState, error: { name: 'Error', message: 'Ошибка' } }, action);
    
    expect(result.isLoading).toBe(true);
    expect(result.error).toBeNull(); 
  });

  it('должен сохранять данные и устанавливать isLoading = false при fetchIngredients.fulfilled', () => {
    const action = fetchIngredients.fulfilled(mockData, 'requestId');
    const result = ingredientsReducer({ ...initialState, isLoading: true }, action);
    
    expect(result.isLoading).toBe(false);
    expect(result.ingredients).toEqual(mockData);
  });

  it('должен сохранять ошибку и устанавливать isLoading = false при fetchIngredients.rejected', () => {
    const action = fetchIngredients.rejected(new Error('Ошибка'), 'requestId');
    
    const result = ingredientsReducer({ ...initialState, isLoading: true }, action);
    
    expect(result.isLoading).toBe(false);
    expect(result.error).toBeDefined();
  });
});