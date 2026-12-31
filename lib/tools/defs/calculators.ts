import { CalendarDays, Calculator, GraduationCap, HandCoins, Percent, PiggyBank, Ruler, Target, UserCheck } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Are my numbers saved?', 'No. They stay on this page and are gone when you close it.'];
const LIMITS = 'Results are estimates. Check anything important with your college or bank.';

export const CALCULATOR_TOOLS: ToolDefinition[] = [
  {
    category: 'calculators', slug: 'scientific', name: 'Scientific calculator', icon: Calculator,
    description: 'Work out sums with powers, roots, logs and trigonometry, and keep a history.',
    keywords: ['maths', 'sin', 'cos', 'tan', 'log', 'root', 'power', 'calculate'], input: 'A calculation', output: 'The answer',
    steps: ['Type a calculation, or use the keys.', 'Choose degrees or radians for angles.', 'Press Enter or = to keep the answer in your history.'],
    faq: [
      ['Why is −2² equal to −4?', 'Powers come before the minus sign, as in written maths. Type (−2)² if you mean the square of minus two.'],
      ['What is the difference between ln and log?', '“ln” is the natural logarithm, with base e. “log” uses base 10.'],
      ['What does % do?', 'It divides by 100. So 15% × 200 is 30.'],
      ['Can I use it in an exam?', 'That is up to your teacher or exam board. Most exams allow only approved handheld calculators.'],
    ],
    limits: 'Answers are accurate to about 12 digits.',
  },
  {
    category: 'calculators', slug: 'gpa', name: 'GPA and CGPA calculator', icon: GraduationCap,
    description: 'Work out your GPA for each semester and your overall CGPA from credits and grades.',
    keywords: ['sgpa', 'cgpa', 'semester', 'marks', 'grade', 'credits', 'college'], input: 'Credits and grades', output: 'GPA and CGPA',
    steps: ['Choose your grading scale.', 'Enter the credits and grade for each subject.', 'Add more semesters to see your overall CGPA.'],
    faq: [
      ['How is GPA worked out?', 'Each grade’s points are multiplied by the subject’s credits. The total is then divided by all the credits.'],
      ['My college uses different points. What can I do?', 'Choose the scale whose points match yours, even if the letters differ. The points are shown next to each grade.'],
      ['Do failed subjects count?', 'Here they do, as zero points. Some universities leave them out until you pass, so check your rules.'],
      PRIVATE,
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'cgpa-percentage', name: 'CGPA to percentage', icon: Percent,
    description: 'Convert a CGPA to a percentage, or the other way round, with your university’s formula.',
    keywords: ['cgpa', 'percentage', 'convert', 'marks', 'cbse', 'grade'], input: 'A CGPA or percentage', output: 'The converted mark',
    steps: ['Choose which way to convert.', 'Enter your mark.', 'Pick the formula your university uses.'],
    faq: [
      ['Which formula should I use?', 'The one your university publishes, often on the back of the marksheet. There is no single rule for the whole country.'],
      ['Where does 9.5 come from?', 'CBSE used it for Class 10 results, and many schools and colleges still do.'],
      ['Will employers accept this?', 'Many ask for an official conversion certificate. Use this for planning, and ask your university for the certificate.'],
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'grade', name: 'Final exam calculator', icon: Target,
    description: 'Find the score you need in the final exam to reach the mark you want.',
    keywords: ['grade', 'final', 'exam', 'needed', 'marks', 'target', 'score'], input: 'Your marks and target', output: 'The score you need',
    steps: ['Enter your mark so far.', 'Enter how much the final exam counts.', 'Enter the overall mark you want.'],
    faq: [
      ['What if I have several marks already?', 'Work out their weighted average first and enter that as your mark so far.'],
      ['What does “not possible” mean?', 'Even full marks in the final would not reach your target. The page shows the best you could finish with.'],
      ['Does it work with grades instead of percentages?', 'Turn the grade into the lowest percentage that earns it, then use that as your target.'],
      PRIVATE,
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'attendance', name: 'Attendance calculator', icon: UserCheck,
    description: 'See how many classes you can miss, or how many you must attend, to stay above the limit.',
    keywords: ['attendance', '75', 'classes', 'bunk', 'miss', 'college', 'percentage'], input: 'Classes held and attended', output: 'Classes you can miss or must attend',
    steps: ['Enter the classes you attended.', 'Enter the classes held so far.', 'Change the required percentage if yours isn’t 75.'],
    faq: [
      ['How is attendance worked out?', 'Classes attended divided by classes held, times 100.'],
      ['Should I add all my subjects together?', 'Only if your college does. Many need the minimum in every subject, so check each one separately.'],
      ['Does medical leave count?', 'Rules differ. Some colleges accept a lower limit with a certificate, so ask your office.'],
      PRIVATE,
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'loan-emi', name: 'Loan EMI calculator', icon: HandCoins,
    description: 'Work out the monthly payment and total interest on an education or personal loan.',
    keywords: ['emi', 'loan', 'interest', 'bank', 'education', 'monthly', 'payment'], input: 'Amount, rate and time', output: 'Monthly payment and yearly breakdown',
    steps: ['Enter the loan amount.', 'Enter the yearly interest rate.', 'Enter how long you have to repay it.', 'Look at the table to see how much goes to interest each year.'],
    faq: [
      ['Why is so much of the early payment interest?', 'Interest is charged on what you still owe. That is highest at the start, so early payments mostly cover interest.'],
      ['What about interest while I am studying?', 'Many education loans add interest during your course. Ask the bank for the amount you will owe when repayment starts, and enter that.'],
      ['Is a longer loan cheaper?', 'Each payment is smaller, but you pay more interest in total. Try both and compare.'],
      PRIVATE,
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'interest', name: 'Interest calculator', icon: PiggyBank,
    description: 'Compare simple and compound interest on savings or a loan.',
    keywords: ['interest', 'simple', 'compound', 'savings', 'deposit', 'bank'], input: 'Amount, rate and time', output: 'Interest and total',
    steps: ['Choose simple or compound interest.', 'Enter the amount, yearly rate and time.', 'For compound interest, choose how often it is added.'],
    faq: [
      ['What is the difference between the two?', 'Simple interest is always on the starting amount. Compound interest is also earned on the interest already added.'],
      ['How often do Indian banks add interest?', 'Fixed deposits are usually compounded every three months. Your bank’s terms will say.'],
      ['Does it include tax?', 'No. Banks may take tax from the interest, so you could receive a little less.'],
      PRIVATE,
    ],
    limits: LIMITS,
  },
  {
    category: 'calculators', slug: 'dates-age', name: 'Age and date calculator', icon: CalendarDays,
    description: 'Find an exact age on any date, or the time between two dates.',
    keywords: ['age', 'date', 'birthday', 'days', 'difference', 'between', 'exam', 'eligibility'], input: 'Two dates', output: 'Years, months and days',
    steps: ['Choose an age or the time between two dates.', 'Enter the dates.', 'Read the answer in years, days and weeks.'],
    faq: [
      ['How do I check my age for an exam form?', 'Enter your date of birth, then set “Age on” to the cut-off date in the notice.'],
      ['Is the last day counted?', 'No. From 1 to 3 January is two days. Add one if you need to include both ends.'],
      ['What if I was born on 29 February?', 'In other years, this tool counts your birthday on 28 February. Some official rules use 1 March.'],
      PRIVATE,
    ],
    limits: 'Uses today’s calendar for all dates, including very old ones.',
  },
  {
    category: 'calculators', slug: 'units', name: 'Unit converter', icon: Ruler,
    description: 'Convert length, weight, temperature, area and more, including tolas, cents and acres.',
    keywords: ['convert', 'cm', 'inch', 'feet', 'kg', 'celsius', 'acre', 'tola', 'units'], input: 'An amount and two units', output: 'The converted amount',
    steps: ['Choose what you are converting.', 'Enter the amount and pick the units.', 'See the same amount in every other unit in the table.'],
    faq: [
      ['Is a kilobyte 1,000 or 1,024 bytes?', 'A kilobyte is 1,000 bytes. A kibibyte (KiB) is 1,024. Windows shows the second but labels it KB.'],
      ['What size is a cup?', 'The metric cup of 250 ml, a teaspoon of 5 ml and a tablespoon of 15 ml. American cups are slightly smaller.'],
      ['How big is a cent of land?', 'One hundredth of an acre, about 40.5 square metres or 435.6 square feet.'],
    ],
    limits: 'Amounts are accurate to about 12 digits.',
  },
];
