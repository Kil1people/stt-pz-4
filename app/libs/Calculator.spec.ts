import {Calculator} from './Calculator';

describe('Calculator', () => {
  let calculator: Calculator;

  beforeEach(() => {
    localStorage.clear();
    document.body.className = '';
    document.body.innerHTML = '<input class="app-result" type="text" id="dashboard">';
    calculator = new Calculator();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  describe('when the calculator is opened', () => {
    it('should use the dashboard input from the page', () => {
      expect(calculator.dashboard).toBe(document.getElementById('dashboard'));
      expect(calculator.dashboard.value).toBe('');
    });

    it('should turn on theme-one', () => {
      expect(document.body.className).toBe('theme-one');
      expect(localStorage.getItem('theme')).toBe('theme-one');
    });
  });

  describe('when the user presses a digit', () => {
    it('should show the digit on the dashboard', () => {
      calculator.printDigit('5');
      expect(calculator.dashboard.value).toBe('5');
    });

    it('should add the next digit to the end', () => {
      calculator.printDigit('5');
      calculator.printDigit('7');
      expect(calculator.dashboard.value).toBe('57');
    });
  });

  describe('when the user presses an operator', () => {
    it.each(['+', '-', '*', '/', '.', '%'])('should add "%s" after a digit', (operator) => {
      calculator.dashboard.value = '5';
      calculator.printAction(operator);
      expect(calculator.dashboard.value).toBe('5' + operator);
    });

    it('should ignore the operator if the dashboard is empty', () => {
      calculator.printAction('+');
      expect(calculator.dashboard.value).toBe('');
    });

    it('should ignore the second operator in a row', () => {
      calculator.dashboard.value = '5+';
      calculator.printAction('*');
      expect(calculator.dashboard.value).toBe('5+');
    });
  });

  describe('when the user presses +/-', () => {
    it('should add minus to a positive number', () => {
      calculator.dashboard.value = '25';
      calculator.printAction('+/-');
      expect(calculator.dashboard.value).toBe('-25');
    });

    it('should remove minus from a negative number', () => {
      calculator.dashboard.value = '-25';
      calculator.printAction('+/-');
      expect(calculator.dashboard.value).toBe('25');
    });

    it('should print minus if the dashboard is empty', () => {
      calculator.printAction('+/-');
      expect(calculator.dashboard.value).toBe('-');
    });
  });

  describe('when the user presses =', () => {
    it.each([
      ['2+9-6', '5'],
      ['2+2*2', '6'],
      ['10/4', '2.5'],
      ['-5+3', '-2'],
      ['1000*10%', '100'],
    ])('should solve %s and show %s', (expression, result) => {
      calculator.dashboard.value = expression;
      calculator.solve();
      expect(calculator.dashboard.value).toBe(result);
    });

    it('should throw an error and keep the expression if it is not finished', () => {
      calculator.dashboard.value = '5+';
      expect(() => calculator.solve()).toThrow();
      expect(calculator.dashboard.value).toBe('5+');
    });
  });

  describe('when the user presses AC', () => {
    it('should clear the dashboard', () => {
      calculator.dashboard.value = '123+4';
      calculator.clr();
      expect(calculator.dashboard.value).toBe('');
    });
  });

  describe('when the user presses Save', () => {
    it('should write the dashboard value to localStorage', () => {
      const setItem = jest.spyOn(Storage.prototype, 'setItem');
      calculator.dashboard.value = '42';
      calculator.save();
      expect(setItem).toHaveBeenCalledTimes(1);
      expect(setItem).toHaveBeenCalledWith('result', '42');
      expect(localStorage.getItem('result')).toBe('42');
    });
  });

  describe('when the user presses Paste', () => {
    it('should print the value read from localStorage', () => {
      const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('42');
      const printDigit = jest.spyOn(calculator, 'printDigit');
      calculator.paste();
      expect(getItem).toHaveBeenCalledWith('result');
      expect(printDigit).toHaveBeenCalledTimes(1);
      expect(printDigit).toHaveBeenCalledWith('42');
      expect(calculator.dashboard.value).toBe('42');
    });

    it('should add the saved value to the current expression', () => {
      calculator.dashboard.value = '42';
      calculator.save();
      calculator.dashboard.value = '8+';
      calculator.paste();
      expect(calculator.dashboard.value).toBe('8+42');
    });
  });

  describe('when the user changes the theme', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    it('should change the theme only after 500 ms', () => {
      const setTheme = jest.spyOn(calculator, 'setTheme');
      calculator.toggleTheme();

      jest.advanceTimersByTime(499);
      expect(setTheme).not.toHaveBeenCalled();
      expect(document.body.className).toBe('theme-one');

      jest.advanceTimersByTime(1);
      expect(setTheme).toHaveBeenCalledTimes(1);
      expect(setTheme).toHaveBeenCalledWith('theme-second');
      expect(document.body.className).toBe('theme-second');
      expect(localStorage.getItem('theme')).toBe('theme-second');
    });

    it('should return to theme-one after the second press', () => {
      calculator.toggleTheme();
      jest.advanceTimersByTime(500);
      calculator.toggleTheme();
      jest.advanceTimersByTime(500);
      expect(document.body.className).toBe('theme-one');
    });

    it('should keep an unknown theme unchanged', () => {
      calculator.setTheme('theme-custom');
      calculator.toggleTheme();
      jest.advanceTimersByTime(500);
      expect(document.body.className).toBe('theme-custom');
    });
  });
});
