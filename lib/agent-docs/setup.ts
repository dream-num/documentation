import type { Locale } from '@/i18n/routing'

export const browserSetupGuidance: Record<Locale, string> = {
  'en-US':
    'For browser setup, prefer list_features then generate_setup. Keep every locale import and registration. locale selects the language. In locales, use mergeLocales under the same language key for every available preset pack (/locales/) and plugin pack (/locale/), including both model and UI packages. Merge feature examples into the existing setup.',
  'zh-CN':
    '初始化浏览器应用时，优先调用 list_features，再调用 generate_setup。保留所有语言包导入和注册代码。locale 只选择语言。请在 locales 的同一语言键下用 mergeLocales 合并所有提供语言包的预设（/locales/）和插件（/locale/），包括模型层和 UI 层。将功能示例合并到已有配置中。',
  'zh-TW':
    '初始化瀏覽器應用程式時，優先呼叫 list_features，再呼叫 generate_setup。保留所有語言套件的匯入和註冊程式碼。locale 只選擇語言。請在 locales 的同一語言鍵下用 mergeLocales 合併所有預設（/locales/）和外掛（/locale/）提供的語言套件，包括模型層和 UI 層。將功能範例合併到現有設定中。',
  'ja-JP':
    'ブラウザーではまず list_features、次に generate_setup を呼び出し、言語パックのインポートと登録をすべて残してください。locale は言語の選択だけを行います。モデルと UI の両方を含め、各プリセット（/locales/）とプラグイン（/locale/）が提供する言語パックを locales の同じ言語キーで mergeLocales に渡してください。機能別の例は既存の設定に統合してください。',
  'ko-KR':
    '브라우저 설정 시 먼저 list_features를 호출한 다음 generate_setup을 호출하세요. 모든 언어 팩의 가져오기 및 등록 코드를 유지하세요. locale은 언어만 선택합니다. 모델과 UI를 포함한 각 프리셋(/locales/) 및 플러그인(/locale/)이 제공하는 언어 팩을 locales의 동일한 언어 키 아래에서 mergeLocales로 병합하세요. 기능별 예제는 기존 설정에 통합하세요.',
  'fr-FR':
    'Pour le navigateur, privilégiez list_features puis generate_setup. Conservez tous les imports et enregistrements de traductions. locale sélectionne la langue. Sous la clé correspondante de locales, utilisez mergeLocales pour fusionner les packs fournis par chaque preset (/locales/) et plugin (/locale/), modèle et interface compris. Intégrez les exemples à la configuration existante.',
  'ru-RU':
    'Для браузера сначала вызовите list_features, затем generate_setup. Сохраните импорт и регистрацию всех языковых пакетов. locale только выбирает язык. В locales под ключом этого языка вызовите mergeLocales для всех языковых пакетов пресетов (/locales/) и плагинов (/locale/), включая модель и интерфейс. Добавляйте примеры функций в существующую конфигурацию.',
  'es-ES':
    'Para el navegador, usa primero list_features y luego generate_setup. Conserva la importación y el registro de todos los paquetes de idioma. locale solo selecciona el idioma. Bajo la clave correspondiente de locales, usa mergeLocales para combinar los paquetes de cada preset (/locales/) y plugin (/locale/), incluidos los del modelo y la interfaz. Integra los ejemplos en la configuración existente.',
}
