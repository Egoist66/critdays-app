<script setup lang="ts">
const sections = [
  {
    icon: '🩸',
    title: 'Что такое CritDays?',
    text: 'CritDays — это удобный ежедневник для отслеживания менструального цикла. Приложение помогает записывать дни месячных, отмечать симптомы и самочувствие, а также автоматически строит прогнозы на основе ваших данных.',
  },
  {
    icon: '🔴',
    title: 'Как начать цикл?',
    text: 'На главном экране (Календарь) нажмите кнопку «Начать» — приложение создаст новый цикл и отметит сегодняшний день как первый день месячных со слабым кровотечением. Когда месячные закончатся, нажмите «Завершить».',
  },
  {
    icon: '📅',
    title: 'Календарь — что означают отметки?',
    text: 'Дни с кровотечением окрашиваются розовым (чем интенсивнее цвет, тем обильнее выделения):',
    flowLevels: [
      { color: 'bg-rose-200', textColor: 'text-rose-900', label: 'слабые' },
      { color: 'bg-rose-400', textColor: 'text-white', label: 'средние' },
      { color: 'bg-rose-600', textColor: 'text-white', label: 'обильные' },
    ],
    markers: [
      { dot: 'bg-rose-300 dark:bg-rose-700', label: 'прогнозируемые дни следующего цикла' },
      { dot: 'bg-green-400 dark:bg-green-600', label: 'фертильное окно (вероятные дни овуляции)' },
      { dot: 'bg-amber-400', label: 'в этот день отмечены симптомы' },
      { dot: 'ring-2 ring-rose-400', label: 'сегодняшняя дата (кольцо вокруг числа)' },
    ],
    calculation: `
      Прогноз фертильных дней строится в три шага:
    `,
    steps: [
      'Приложение вычисляет среднюю длину вашего цикла на основе всех завершённых циклов.',
      'К дате начала последних месячных прибавляется средняя длина цикла — так получается прогнозируемая дата следующих месячных.',
      'От этой даты отсчитывается 14 дней назад (предполагаемая овуляция), а затем ещё 5 дней назад — получается фертильное окно: 6 дней, когда вероятность зачатия наиболее высока.',
    ],
    note: 'Для расчёта используется дата овуляции как день за 14 дней до предполагаемого начала следующего цикла. Фертильное окно включает 5 дней до овуляции и сам день овуляции.',
  },
  {
    icon: '✏️',
    title: 'Запись дня — как заполнять?',
    text: 'На странице «Запись» вы можете выбрать дату и подробно описать день:',
    bullets: [
      'Кровотечение: слабые, средние или обильные',
      'Симптомы: выберите все подходящие из списка (боли, усталость, вздутие и др.)',
      'Настроение: от грустного до отличного — нажмите на эмодзи',
      'Заметки: добавьте любые подробности о самочувствии',
    ],
    note: 'Данные сохраняются сразу после редактирования даты — можно вернуться и дополнить запись позже.',
  },
  {
    icon: '📊',
    title: 'Статистика — анализ цикла',
    text: 'На основе записанных данных приложение рассчитывает:',
    bullets: [
      'Прогноз следующих месячных и сколько дней осталось',
      'Среднюю длину цикла (от первого дня месячных до первого дня следующих)',
      'Среднюю длину месячных (сколько дней идёт кровотечение)',
      'Количество записанных циклов',
      'Вариацию цикла (разница между самым коротким и длинным)',
      'Фертильное окно — дни, наиболее благоприятные для зачатия',
    ],
    note: 'Для точных прогнозов нужно записать минимум 2–3 завершённых цикла.',
  },
  {
    icon: '📋',
    title: 'История циклов',
    text: 'На странице «История» отображаются все завершённые циклы. Для каждого цикла показаны даты начала и конца, продолжительность в днях, цветная полоса интенсивности кровотечения и список симптомов, которые встречались в этом цикле.',
  },
  {
    icon: '💾',
    title: 'Где хранятся данные?',
    text: 'Все данные сохраняются в localStorage вашего браузера. Они не передаются на сервер и доступны только вам. При очистке кэша браузера данные могут быть потеряны — рекомендуется периодически делать резервную копию.',
  },
  {
    icon: '🌙',
    title: 'Тёмная тема',
    text: 'Приложение автоматически подстраивается под системные настройки оформления вашего устройства (светлая или тёмная тема).',
  },
]

const faq = [
  {
    q: 'Что делать, если я забыла нажать «Завершить»?',
    a: 'Вы можете просто начать новый цикл — предыдущий закроется автоматически или вы сможете отредактировать даты позже.',
  },
  {
    q: 'Почему прогноз может быть неточным?',
    a: 'Прогноз основан на средних значениях ваших предыдущих циклов. Чем больше циклов вы запишете, тем точнее будет прогноз.',
  },
  {
    q: 'Можно ли редактировать записи за прошлые дни?',
    a: 'Да. На странице «Запись» выберите нужную дату в поле вверху, измените данные и нажмите «Сохранить».',
  },
]
</script>

<template>
  <div class="flex-1 px-4 pt-4 pb-24">
    <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-1">Гайд по приложению</h1>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">Как пользоваться CritDays</p>

    <div class="space-y-3 mb-6">
      <div
        v-for="(section, idx) in sections"
        :key="idx"
        class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4"
      >
        <div class="flex items-start gap-3">
          <span class="text-xl flex-shrink-0 mt-0.5">{{ section.icon }}</span>
          <div class="min-w-0">
            <h3 class="font-semibold text-sm text-gray-800 dark:text-gray-200 mb-1">{{ section.title }}</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{{ section.text }}</p>
            <div v-if="section.flowLevels" class="mt-3 flex items-center gap-2 flex-wrap">
              <span
                v-for="fl in section.flowLevels"
                :key="fl.label"
                class="px-3 py-1.5 rounded-full text-xs font-semibold text-center inline-flex items-center justify-center shadow-sm"
                :class="[fl.color, fl.textColor]"
              >
                {{ fl.label }}
              </span>
            </div>
            <div v-if="section.markers" class="mt-3 bg-rose-50/50 dark:bg-gray-800/50 rounded-xl p-3 space-y-2.5">
              <div
                v-for="(marker, mi) in section.markers"
                :key="mi"
                class="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-3"
              >
                <span class="w-4 h-4 rounded-full flex-shrink-0 ring-1 ring-white/20" :class="marker.dot"></span>
                <span>{{ marker.label }}</span>
              </div>
            </div>
            <ul v-if="section.bullets" class="mt-2 space-y-1.5">
              <li
                v-for="(bullet, bi) in section.bullets"
                :key="bi"
                class="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0 mt-1.5"></span>
                <span>{{ bullet }}</span>
              </li>
            </ul>
            <div v-if="section.calculation" class="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <p>{{ section.calculation }}</p>
              <ol class="mt-2 space-y-2 list-none">
                <li
                  v-for="(step, si) in section.steps"
                  :key="si"
                  class="flex items-start gap-2.5"
                >
                  <span class="w-5 h-5 flex items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 text-[11px] font-bold flex-shrink-0 mt-0.5">{{ si + 1 }}</span>
                  <span>{{ step }}</span>
                </li>
              </ol>
            </div>
            <p v-if="section.note" class="mt-3 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/25 border border-rose-200/50 dark:border-rose-800/30 px-3 py-2 rounded-lg leading-relaxed">
              💡 {{ section.note }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <h2 class="text-lg font-bold text-gray-800 dark:text-gray-100 mb-3">Частые вопросы</h2>
    <div class="space-y-2 mb-6">
      <details
        v-for="(item, idx) in faq"
        :key="idx"
        class="group bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 overflow-hidden transition-all"
      >
        <summary class="px-4 py-3.5 text-sm font-medium text-gray-800 dark:text-gray-200 cursor-pointer active:bg-rose-50 dark:active:bg-gray-800 select-none flex items-center justify-between list-none [&::-webkit-details-marker]:hidden">
          <span>{{ item.q }}</span>
          <span class="text-rose-400 text-xs ml-2 transition-transform group-open:rotate-180">▼</span>
        </summary>
        <div class="px-4 pb-3.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-rose-100 dark:border-gray-800 pt-3 mt-0">
          {{ item.a }}
        </div>
      </details>
    </div>

    <div class="text-center py-4 text-xs text-gray-400 dark:text-gray-600">
      CritDays v1.0 · Все данные хранятся локально
    </div>
  </div>
</template>
