import {
  constructorReducer,
  initialState,
  addIngredient,
  removeIngredient,
  clearConstructor,
  moveIngredient
} from './constructorSlice';

import type { TIngredient } from '../../utils/types'; 

describe('Тестирование редьюсера constructorSlice', () => {
  const mockBun: TIngredient = {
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
  };

  const mockMain: TIngredient = {
    _id: '2',
    name: 'Котлета',
    type: 'main',
    price: 200,
    proteins: 20,
    fat: 20,
    carbohydrates: 20,
    calories: 200,
    image: 'img',
    image_mobile: 'img',
    image_large: 'img',
  };

  it('должен вернуть начальное состояние при вызове с неизвестным экшеном', () => {
    const result = constructorReducer(undefined, { type: 'UNKNOWN' });
    expect(result).toEqual(initialState);
  });

  it('должен добавлять булку', () => {
    const action = addIngredient(mockBun);
    const result = constructorReducer(initialState, action);
    expect(result.bun).toEqual(expect.objectContaining(mockBun));
  });

  it('должен добавлять начинку', () => {
    const action = addIngredient(mockMain);
    const result = constructorReducer(initialState, action);
    expect(result.ingredients.length).toBe(1);
    expect(result.ingredients[0]).toEqual(expect.objectContaining(mockMain));
  });

  it('должен удалять ингредиент по id', () => {
    const state = {
      ...initialState,
      ingredients: [{ ...mockMain, id: 'unique-id' }],
    };
    const action = removeIngredient('unique-id');
    const result = constructorReducer(state, action);
    expect(result.ingredients.length).toBe(0);
  });

    it('должен менять порядок ингредиентов (moveIngredient)', () => {
    const state = {
      ...initialState,
      ingredients: [
        { ...mockMain, id: '1', name: 'Первый' },
        { ...mockMain, id: '2', name: 'Второй' },
        { ...mockMain, id: '3', name: 'Третий' }
      ]
    };
    const action = moveIngredient({ from: 0, to: 2 });
    const result = constructorReducer(state, action);
    
    expect(result.ingredients[0].name).toBe('Второй');
    expect(result.ingredients[1].name).toBe('Третий');
    expect(result.ingredients[2].name).toBe('Первый');
  });

  it('должен очищать конструктор', () => {
    const state = {
      bun: { ...mockBun, id: 'bun-id' },
      ingredients: [{ ...mockMain, id: 'unique-id' }],
    };
    const action = clearConstructor();
    const result = constructorReducer(state, action);
    expect(result.bun).toBeNull();
    expect(result.ingredients.length).toBe(0);
  });
});
