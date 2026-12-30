import type { catalog } from './catalog'

// Public help only. Do not include paths, private data or messages from an actual document.
interface IGuideText {
  title: string
  why: string
  outcome?: string
  fix: string
}

type DiagnosticGuide<T extends IGuideText> = {
  api: string
  en: T
  zh: T
} & ({ before: string; after: string; language?: 'tsx' | 'json' } | { checks: { zh: string[]; en: string[] } })

// Reporting does not determine whether the operation succeeds. Document the result for each API.
type DiagnosticGuides = {
  [Code in keyof typeof catalog]: DiagnosticGuide<
    (typeof catalog)[Code]['action'] extends 'report' ? IGuideText & { outcome: string } : IGuideText
  >
}

export const guides = {
  U10001: {
    en: {
      title: 'Duplicate plugin registration',
      why: 'A plugin with the same pluginName is already registered. For example, the filter plugin was registered in a batch and then added again during setup.',
      outcome: 'The duplicate registration throws synchronously. The original plugin stays registered.',
      fix: 'Check the preset and plugin dependencies. Register the plugin once, before its dependents. Give distinct plugins unique names.',
    },
    zh: {
      title: '插件重复注册',
      why: '同一实例已经注册了相同 pluginName 的插件。例如，批量注册列表里已经包含筛选插件，初始化代码又单独注册了一次。',
      outcome: '重复注册时会同步抛出异常。原插件仍然有效，新插件不会替换它。',
      fix: '检查预设、依赖插件和手动注册列表。同一插件只注册一次，放在依赖它的插件之前。不同插件请使用不同名称。',
    },
    api: 'Univer.registerPlugin',
    before:
      'univer.registerPlugins([[UniverSheetsPlugin], [UniverSheetsFilterPlugin]])\nuniver.registerPlugin(UniverSheetsFilterPlugin)',
    after: 'univer.registerPlugins([[UniverSheetsPlugin], [UniverSheetsFilterPlugin]])',
  },
  U10002: {
    en: {
      title: 'Missing plugin name',
      why: 'The plugin class has no static pluginName or the value is empty.',
      fix: 'Declare a non-empty static pluginName. Prefix it with your organization name to avoid collisions.',
    },
    zh: {
      title: '插件缺少名称',
      why: '插件类没有声明静态属性 pluginName，或者名称为空。',
      fix: '声明非空的静态 pluginName。可以加上组织名称作为前缀，避免与其他插件重名。',
    },
    api: 'Plugin.pluginName',
    before:
      'class SalesPlugin extends Plugin {\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)',
    after:
      "class SalesPlugin extends Plugin {\n  static override pluginName = 'acme.sales'\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)",
  },
  U10003: {
    en: {
      title: 'Invalid plugin type',
      why: 'Looking up a workbook before it exists returns UNRECOGNIZED. Registration fails when a plugin uses that result as its type.',
      fix: 'Choose the UniverInstanceType that matches the document. For a spreadsheet plugin, use UNIVER_SHEET.',
    },
    zh: {
      title: '插件类型无效',
      why: '在工作簿创建前用它的 ID 查询类型，getUnitType 会返回 UNRECOGNIZED。用这个值声明插件类型时，注册会失败。',
      fix: '根据文档类型选择有效的 UniverInstanceType。例如，电子表格插件使用 UNIVER_SHEET。',
    },
    api: 'Plugin.type',
    before:
      "class SalesPlugin extends Plugin {\n  static override pluginName = 'acme.sales'\n  static override type = instances.getUnitType('sales-book')\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)",
    after:
      "class SalesPlugin extends Plugin {\n  static override pluginName = 'acme.sales'\n  static override type = UniverInstanceType.UNIVER_SHEET\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)",
  },
  U10004: {
    en: {
      title: 'Incompatible plugin dependency',
      why: 'A plugin without an explicit type runs for every document type. It depends on a plugin that only runs for spreadsheets.',
      fix: 'Move the dependency to a plugin of the same document type. Keep universal plugins independent of document-specific features.',
    },
    zh: {
      title: '插件依赖的文档类型不兼容',
      why: '插件没有声明 type 时默认是通用插件。它依赖了仅在电子表格中生效的插件。',
      fix: '把依赖移到相应文档类型的插件中。通用插件只依赖通用能力。',
    },
    api: 'DependentOn',
    before:
      "@DependentOn(UniverSheetsPlugin)\nclass SalesPlugin extends Plugin {\n  static override pluginName = 'acme.sales'\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)",
    after:
      "@DependentOn(UniverSheetsPlugin)\nclass SalesPlugin extends Plugin {\n  static override pluginName = 'acme.sales'\n  static override type = UniverInstanceType.UNIVER_SHEET\n  constructor(_config: unknown, @Inject(Injector) protected override _injector: Injector) {\n    super()\n  }\n}\nuniver.registerPlugin(SalesPlugin)",
  },
  U10005: {
    en: {
      title: 'Command not registered',
      why: 'The command ID was missing when executeCommand or syncExecuteCommand ran.',
      outcome:
        'The command does not run. syncExecuteCommand throws immediately. executeCommand returns a rejected promise.',
      fix: 'Check the ID and load the owning plugin first. Register custom commands before calling them.',
    },
    zh: {
      title: '命令尚未注册',
      why: '调用 executeCommand 或 syncExecuteCommand 时，找不到指定的命令 ID。',
      outcome: '命令没有执行。syncExecuteCommand 会立即抛出异常，executeCommand 则返回一个已被拒绝的 Promise。',
      fix: '检查命令 ID，先加载提供命令的插件。自定义命令需在首次执行前完成注册。',
    },
    api: 'ICommandService.executeCommand',
    before: 'await commands.executeCommand(exportCsv.id)',
    after: 'commands.registerCommand(exportCsv)\nawait commands.executeCommand(exportCsv.id)',
  },
  U10006: {
    en: {
      title: 'Duplicate command ID',
      why: 'A command with this ID is already registered.',
      fix: 'Register once. Dispose the previous registration before replacing it, or give unrelated commands different IDs.',
    },
    zh: {
      title: '命令 ID 重复',
      why: '已有命令使用了相同的 ID。',
      fix: '同一命令只注册一次。替换命令前先释放原注册项，不同命令使用不同的 ID。',
    },
    api: 'ICommandService.registerCommand',
    before:
      "commands.registerCommand({ ...exportCsv, id: 'sales.export' })\ncommands.registerCommand({ ...exportPdf, id: 'sales.export' })",
    after:
      "commands.registerCommand({ ...exportCsv, id: 'sales.export' })\ncommands.registerCommand({ ...exportPdf, id: 'sales.export-pdf' })",
  },
  U10007: {
    api: 'ICommandService.beforeCommandExecuted',
    zh: {
      title: '命令监听器重复订阅',
      why: '命令监听器按实例订阅。在遍历工作表时反复订阅同一回调，处理到第二张工作表时就会抛错。',
      fix: '保留一次订阅。组件重新挂载前，先释放旧订阅。',
    },
    en: {
      title: 'Duplicate command listener',
      why: 'Command listeners belong to the instance. Subscribing the same callback inside a worksheet loop fails on the second sheet.',
      fix: 'Dispose the first subscription before mounting the listener again.',
    },
    before:
      'for (const sheet of workbook.getSheets()) {\n  commands.beforeCommandExecuted(trackCommand)\n  indexSheet(sheet)\n}',
    after:
      'commands.beforeCommandExecuted(trackCommand)\nfor (const sheet of workbook.getSheets()) {\n  indexSheet(sheet)\n}',
  },
  U10008: {
    api: 'ICommandService.registerMultipleCommand',
    zh: {
      title: '命令注册模式冲突',
      why: '这个 ID 已经注册为单个命令，不能再用来注册多命令。',
      fix: '同一个 ID 不能混用 registerCommand 和 registerMultipleCommand。为多命令分配独立 ID，或者让这个 ID 的所有处理器都用 registerMultipleCommand 注册。',
    },
    en: {
      title: 'Conflicting command registration modes',
      why: 'A single command already uses the ID requested for a multi-command.',
      fix: 'Do not mix registerCommand and registerMultipleCommand for the same ID. Choose a different ID or register all handlers for this ID with registerMultipleCommand.',
    },
    before:
      "commands.registerCommand({ ...saveWorkbook, id: 'sales.save' })\ncommands.registerMultipleCommand({ ...saveSelection, id: 'sales.save' })",
    after:
      "commands.registerCommand({ ...saveWorkbook, id: 'sales.save' })\ncommands.registerMultipleCommand({ ...saveSelection, id: 'sales.save-selection' })",
  },
  U10009: {
    api: 'ICommandService.syncExecuteCommand',
    zh: {
      title: '同步命令返回了 Promise',
      why: '同步执行命令时，处理函数返回了 Promise。',
      fix: '需要等待异步结果时，改用 await executeCommand(...)。使用 syncExecuteCommand 时让处理函数直接返回结果。',
    },
    en: {
      title: 'Async handler in a synchronous command',
      why: 'The command returned a Promise to a synchronous caller.',
      fix: 'Await executeCommand or provide a synchronous handler.',
    },
    before: 'commands.syncExecuteCommand(exportCsv.id)',
    after: 'await commands.executeCommand(exportCsv.id)',
  },
  U10010: {
    api: 'LifecycleService.stage',
    zh: {
      title: '生命周期阶段回退',
      why: '插件在工作簿已经就绪后初始化工具栏，又把生命周期从 Ready 写回了 Starting。生命周期不能回退。',
      fix: '插件只需等到某阶段再执行时，调用 onStage。它在阶段已到达时也会完成，无需把 stage 写回旧值。',
    },
    en: {
      title: 'Lifecycle stage moved backwards',
      why: 'The workbook is already ready when the toolbar initializes. Assigning Starting at that point would move the lifecycle backwards.',
      fix: 'Use onStage to wait for initialization. It also resolves when that stage has already passed, so the caller need not reset stage.',
    },
    before: 'lifecycle.stage = LifecycleStages.Starting\nbindToolbar()',
    after: 'await lifecycle.onStage(LifecycleStages.Ready)\nbindToolbar()',
  },
  U10011: {
    api: 'LocaleService.load',
    zh: {
      title: '语言资源未初始化',
      why: '调用 t 时，语言资源尚未初始化或已随实例销毁。单个翻译键缺失只会返回键名，不会触发此错误。',
      fix: '直接使用 LocaleService 时，先用 load 加载语言资源，再调用 setLocale 和 t。通过 Univer 创建实例时，传入匹配的 locale 和 locales。实例销毁后应移除仍在使用旧服务的回调。',
    },
    en: {
      title: 'Locale resources unavailable',
      why: 'The translation store has not been initialized or was disposed. A missing translation key alone returns the key.',
      fix: 'When using LocaleService directly, load the language pack before setting the locale and translating. With Univer, supply matching locale and locales options. Remove callbacks that outlive their instance.',
    },
    before: "locale.t('menu.copy')",
    after: "locale.load({ 'en-US': enUS })\nlocale.setLocale('en-US')\nlocale.t('menu.copy')",
  },
  U10012: {
    api: 'Univer.createUnit',
    zh: {
      title: '文档类型未注册',
      why: '调用 createUnit 时，对应文档类型的构造函数还没有注册。例如，项目只接入了表格插件，却尝试创建白板。',
      fix: 'Univer 已内置表格和文档的构造函数。创建白板前，先注册 @univerjs-pro/boards 的 UniverBoardsPlugin。',
    },
    en: {
      title: 'Missing document constructor',
      why: 'createUnit has no constructor for this document type. For example, an application configured for spreadsheets tries to open a board.',
      fix: 'Univer includes constructors for spreadsheets and documents. For boards, register UniverBoardsPlugin from @univerjs-pro/boards first.',
    },
    before: 'univer.createUnit(UniverInstanceType.UNIVER_BOARD, data)',
    after: 'univer.registerPlugin(UniverBoardsPlugin)\nuniver.createUnit(UniverInstanceType.UNIVER_BOARD, data)',
  },
  U10013: {
    api: 'SheetInterceptorService.interceptCommand',
    zh: {
      title: '拦截器重复注册',
      why: '同一个拦截器对象在同一条处理链上注册了两次。',
      fix: '同一拦截器对象只能注册一次。检查组件反复挂载时有没有把上一次返回的 IDisposable 释放掉。',
    },
    en: {
      title: 'Duplicate interceptor',
      why: 'The same interceptor object appears twice in a chain.',
      fix: 'Register each interceptor object once. Dispose its registration when the component unmounts.',
    },
    before:
      'for (const sheet of workbook.getSheets()) {\n  service.interceptCommand(protectTotals)\n  indexSheet(sheet)\n}',
    after:
      'service.interceptCommand(protectTotals)\nfor (const sheet of workbook.getSheets()) {\n  indexSheet(sheet)\n}',
  },
  U10014: {
    api: 'setSource / build',
    zh: {
      title: '图片缺少来源',
      why: '构建图片时还没有指定图片来源。',
      fix: '把非空图片地址传给 setSource，再调用 build。若图片由异步上传产生，等待上传结果后再构建。',
    },
    en: {
      title: 'Missing image source',
      why: 'The image builder has no source.',
      fix: 'Wait for the upload to finish, pass the non-empty image source to setSource, then call build.',
    },
    before: 'const image = page.newImage().setSize(120, 80)\nimage.build()',
    after: 'const image = page.newImage().setSize(120, 80)\nimage.setSource(imageURL)\nimage.build()',
  },
  U10015: {
    api: 'RichTextBuilder.columns',
    zh: {
      title: '分栏数无效',
      why: '分栏数必须是正整数。用户清空分栏输入框后，Number 会把空字符串转为 0。',
      fix: '调用 columns 时传入配置对象。count 必须是正整数，单栏传 { count: 1 }。',
    },
    en: {
      title: 'Invalid column count',
      why: 'Column counts must be positive integers. Number converts an empty input to zero.',
      fix: 'Pass an options object to columns. Set count to a positive integer, using { count: 1 } for a single column.',
    },
    before: 'const count = Number(columnInput.value)\ntext.columns({ count })',
    after: 'const count = Number(columnInput.value) || 1\ntext.columns({ count })',
  },
  U10016: {
    api: 'setOpacity',
    zh: {
      title: '图片透明度无效',
      why: '图片透明度超出了 0 到 1 的范围，或传入的值不是有限数。',
      fix: 'opacity 用小数表示。半透明传 0.5，完全不透明传 1。',
    },
    en: {
      title: 'Invalid image opacity',
      why: 'Opacity is outside the finite interval from zero to one.',
      fix: 'Use a fraction such as 0.5 for a half-transparent image.',
    },
    before: 'image.setOpacity(50)',
    after: 'image.setOpacity(0.5)',
  },
  U10017: {
    api: 'RichTextBuilder.delete',
    zh: {
      title: '删除范围无效',
      why: '模板里没有要删除的占位符时，indexOf 返回 -1。把它作为起始位置传给 delete 会失败，删除数量也不能为负。',
      fix: '只传一个参数时传删除数量。传两个参数时，起始位置和删除数量都要大于或等于 0。',
    },
    en: {
      title: 'Invalid text deletion range',
      why: 'If the template has no price placeholder, indexOf returns -1. Passing that offset or a negative count to delete fails.',
      fix: 'Use a non-negative count alone or provide both a non-negative start and count.',
    },
    before: "const start = text.toPlainText().indexOf('{{price}}')\ntext.delete(start, '{{price}}'.length)",
    after:
      "const start = text.toPlainText().indexOf('{{price}}')\nif (start !== -1) {\n  text.delete(start, '{{price}}'.length)\n}",
  },
  U10018: {
    api: 'RichTextValue.create',
    zh: {
      title: '富文本缺少正文',
      why: '创建富文本时，传入的文档数据缺少 body。',
      fix: '如果输入是文档快照，检查 body 和 body.dataStream 是否存在。如果只有一段纯文本，使用 RichTextBuilder.create() 创建空正文，再调用 insertText。',
    },
    en: {
      title: 'Missing rich text body',
      why: 'The document data has no body.',
      fix: 'Check body and body.dataStream on imported snapshots. For plain text, start with RichTextBuilder.create() and insert the text into the empty body.',
    },
    before: "const product = { id: 'sku-42', description: 'Coffee' }\nRichTextValue.create(product)",
    after:
      "const product = { id: 'sku-42', description: 'Coffee' }\nRichTextBuilder.create().insertText(product.description)",
  },
  U10019: {
    api: 'TextX.invert',
    zh: {
      title: '缺少撤销所需的原始正文',
      why: '撤销删除需要原文，撤销样式变更需要原样式。DELETE 缺少 body 或 RETAIN 缺少 oldBody 时，TextX 无法构造逆操作。',
      fix: '将操作和修改前的正文传给 TextX.makeInvertible，再把返回值传给 TextX.invert。不能传修改后的正文，否则已删除的内容可能无法还原。',
    },
    en: {
      title: 'Missing data for inverse text operations',
      why: 'Inverting a deletion requires the deleted text. Restoring a formatting change requires the old styles. A DELETE without body or a RETAIN missing required oldBody data cannot be inverted.',
      fix: 'Pass the actions and the body from before the edit to TextX.makeInvertible. Invert the returned actions. The edited body may no longer contain the deleted text.',
    },
    before: 'const undo = TextX.invert(actions)',
    after: 'const captured = TextX.makeInvertible(actions, bodyBefore)\nconst undo = TextX.invert(captured)',
  },
  U10020: {
    api: 'DocumentDataModel.reset',
    zh: {
      title: '快照与文档不匹配',
      why: 'reset 收到的快照属于另一个文档。',
      fix: '核对快照的 id，使用当前文档的快照重置模型。其他文档应使用各自的模型。',
    },
    en: {
      title: 'Snapshot belongs to another document',
      why: 'The snapshot ID differs from the document being reset.',
      fix: "Use the current document's snapshot or reset the matching model.",
    },
    before: 'const active = models.get(activeId)\nactive.reset(restoredSnapshot)',
    after: 'const target = models.get(restoredSnapshot.id)\nif (target) target.reset(restoredSnapshot)',
  },
  U10021: {
    api: 'makeSelection',
    zh: {
      title: '选区起止位置颠倒',
      why: '从右向左拖选文本时，松开鼠标的位置可能早于起点。直接按拖动顺序传参会让结束位置小于开始位置。',
      fix: '传入选区前将两个偏移量按从小到大的顺序排列。',
    },
    en: {
      title: 'Reversed text selection',
      why: 'Dragging backwards can put the focus before the anchor. Passing the offsets in drag order reverses the selection bounds.',
      fix: 'Pass offsets in ascending order.',
    },
    before: 'const anchor = 8\nconst focus = 3\nmakeSelection(anchor, focus)',
    after: 'const anchor = 8\nconst focus = 3\nmakeSelection(Math.min(anchor, focus), Math.max(anchor, focus))',
  },
  U10022: {
    api: 'RichTextRunBuilder.setText',
    zh: {
      title: '文本片段包含结构分隔符',
      why: '替换一段连续文本时，替换内容包含分段符或分节符。',
      fix: 'setText 只能替换当前文本片段。要生成新段落，请通过父级 RichTextBuilder 的 insertText 插入包含段落分隔符的文本，再重新取得文本片段。',
    },
    en: {
      title: 'Break inside a text run',
      why: 'Replacement text includes a paragraph or section break.',
      fix: 'Use setText within one run. To start another paragraph, insert the paragraph break through the parent RichTextBuilder, then obtain the current runs.',
    },
    before: "run.setText('Name\\rAddress')",
    after: "text.insertText('Name\\rAddress')",
  },
  U10023: {
    api: 'RichTextBuilder.getTextRuns',
    zh: {
      title: '富文本子对象已失效',
      why: '之前取得的段落或文本片段记录着旧位置。父级构建器的编辑操作已使这些位置失效。',
      fix: '在 insertText、delete 或修改样式后重新调用 getParagraphs 或 getTextRuns。从新列表中选择要修改的段落或文本片段。',
    },
    en: {
      title: 'Stale rich text child',
      why: 'The paragraph or run refers to offsets from before an edit to the parent builder.',
      fix: 'Call getParagraphs or getTextRuns again after inserting, deleting or restyling text. Select the target from the new list.',
    },
    before: "const run = text.getTextRuns()[0]\ntext.insertText(0, 'Total: ')\nrun.getText()",
    after: "text.insertText(0, 'Total: ')\nconst run = text.getTextRuns()[0]\nrun.getText()",
  },
  U10024: {
    api: 'RichTextRunBuilder.setText',
    zh: {
      title: '文本片段已被删除',
      why: "setText('') 删除了当前文本片段。继续通过这个对象读取或写入都会抛错。",
      fix: '要替换原文，直接调用一次 setText 并传入新文本。清空后要在原位置插入内容，应使用父级构建器的 insertText。',
    },
    en: {
      title: 'The text run has been deleted',
      why: "Calling setText('') deleted the run. Subsequent reads or writes through that handle fail.",
      fix: 'Replace the text in one setText call. If the run has already been deleted, insert the new text through the parent builder.',
    },
    before: "run.setText('')\nrun.setText('New')",
    after: "run.setText('New')",
  },
  U10025: {
    api: 'Univer.createUnit',
    zh: {
      title: '文档 ID 重复',
      why: '同一实例中已经有相同 ID 的工作簿或文档。例如，直接用 save() 的快照创建副本时，快照仍带有原工作簿的 ID。',
      fix: '复用已有对象，或为新对象指定唯一的 unitId。如果要重新创建，先释放原对象。',
    },
    en: {
      title: 'Duplicate document ID',
      why: 'Another workbook or document in this instance has the same ID. For example, a snapshot from save() keeps the ID of the open workbook.',
      fix: 'Reuse the existing unit or assign a unique ID. Dispose the old unit before recreating it.',
    },
    before: 'const draft = workbook.save()\nuniverAPI.createWorkbook(draft)',
    after: "const draft = workbook.save()\nuniverAPI.createWorkbook({ ...draft, id: 'sales-copy' })",
  },
  U10026: {
    api: 'LifecycleService.lifecycle$',
    zh: {
      title: '在生命周期回调中再次切换阶段',
      why: 'Univer 正在通知订阅者已进入某个阶段。此时订阅回调又修改了 stage。例如，收到 Ready 后立即写入 Rendered。',
      fix: '如果要在渲染完成后初始化视图，用 onStage(LifecycleStages.Rendered) 等待。让 Univer 推进生命周期。',
    },
    en: {
      title: 'Lifecycle stage changed inside a stage listener',
      why: 'A subscriber assigned stage while Univer was still notifying listeners of a change. For example, the Ready callback tried to advance to Rendered.',
      fix: 'Wait for onStage(LifecycleStages.Rendered) before initializing your view. Let Univer advance the lifecycle.',
    },
    before:
      'lifecycle.lifecycle$.subscribe(stage => {\n  if (stage === LifecycleStages.Ready) {\n    lifecycle.stage = LifecycleStages.Rendered\n  }\n})',
    after: 'await lifecycle.onStage(LifecycleStages.Rendered)\ninitializeView()',
  },
  U10027: {
    api: 'normalizeLocaleTag',
    zh: {
      title: '语言标签格式无效',
      why: '语言标签格式无效。',
      fix: '使用连字符分隔语言和地区，例如 zh-CN、en-US。如果配置来自系统环境变量，先去掉编码后缀并转换分隔符。',
    },
    en: {
      title: 'Invalid language tag',
      why: 'The language tag is not valid BCP 47.',
      fix: 'Use hyphenated language tags such as zh-CN or en-US. Strip encoding suffixes and convert separators before using a system locale.',
    },
    before: "normalizeLocaleTag('zh_CN')",
    after: "normalizeLocaleTag('zh-CN')",
  },
  U10028: {
    api: 'ObjectPermissionService.registerRuleModel',
    zh: {
      title: '权限规则模型重复注册',
      why: '这类对象已经注册过权限规则模型。',
      fix: '同一对象类型只注册一个模型。检查多个插件是否重复调用了 registerRuleModel。',
    },
    en: {
      title: 'Duplicate permission rule model',
      why: 'A rule model already handles this object type.',
      fix: 'Check plugin initialization and register a single model per type.',
    },
    before:
      'for (const sheet of workbook.getSheets()) {\n  permissions.registerRuleModel(type, model, mutationId)\n  loadRules(sheet)\n}',
    after:
      'permissions.registerRuleModel(type, model, mutationId)\nfor (const sheet of workbook.getSheets()) {\n  loadRules(sheet)\n}',
  },
  U10029: {
    api: 'ObjectPermissionService.save',
    zh: {
      title: '权限规则模型未注册',
      why: '保存权限时，远端请求已经开始，但提交本地规则前，对应模型的注册被释放了。',
      fix: '让权限模型的注册保持到所有在途保存操作结束。卸载插件时，先等待这些操作完成，再释放注册。',
    },
    en: {
      title: 'Missing permission rule model',
      why: 'The permission request started with a registered model, but the registration was disposed before the local rule could be committed.',
      fix: 'Keep the rule model registered until all pending saves settle. Wait for those operations before disposing the registration on plugin teardown.',
    },
    before:
      'const sub = permissions.registerRuleModel(rootType, model, mutationId)\nconst saving = permissions.save(target, policy)\nsub.dispose()\nawait saving',
    after:
      'const sub = permissions.registerRuleModel(rootType, model, mutationId)\ntry {\n  await permissions.save(target, policy)\n} finally {\n  sub.dispose()\n}',
  },
  U10030: {
    api: 'PermissionService.composePermission$',
    zh: {
      title: '权限点未注册',
      why: '正在查询的权限点还没有注册。',
      fix: '找出错误中给出的权限点 ID，检查拼写以及所属插件的加载顺序。自定义权限点先用 addPermissionPoint 注册，再把它的 id 放进查询列表。',
    },
    en: {
      title: 'Unknown permission point',
      why: 'A permission query refers to an unregistered point.',
      fix: 'Check the reported point ID and the loading order of its plugin. Register custom points with addPermissionPoint before putting their IDs in the query.',
    },
    before: 'permissions.composePermission$([point.id])',
    after: 'permissions.addPermissionPoint(point)\npermissions.composePermission$([point.id])',
  },
  U10031: {
    api: 'ResourceManagerService.registerPluginResource',
    zh: {
      title: '插件资源重复注册',
      why: '同名插件已经注册过资源处理器。',
      fix: '注册表按 hook.pluginName 区分资源。检查插件是否在每次打开文档时都注册一次。同一插件只注册一次，各文档的数据通过回调中的 unitId 区分。',
    },
    en: {
      title: 'Duplicate resource handler',
      why: 'Two resource handlers use the same plugin name.',
      fix: "Resources are keyed by hook.pluginName. Register the hook once per plugin and use the callback's unitId to distinguish documents.",
    },
    before:
      'for (const snapshot of snapshots) {\n  resources.registerPluginResource(hook)\n  univerAPI.createWorkbook(snapshot)\n}',
    after:
      'resources.registerPluginResource(hook)\nfor (const snapshot of snapshots) {\n  univerAPI.createWorkbook(snapshot)\n}',
  },
  U10032: {
    api: 'SheetViewModel.registerCellContentInterceptor',
    zh: {
      title: '工作表视图拦截器冲突',
      why: '工作表视图的这个位置已经有拦截器。',
      fix: '替换单元格内容或行筛选拦截器前，先释放现有的注册。即使传入不同对象也不能同时注册两个。',
    },
    en: {
      title: 'Sheet view interceptor already installed',
      why: 'The cell content or row filter slot is occupied.',
      fix: 'Dispose the previous registration before installing a new interceptor.',
    },
    before: 'view.registerCellContentInterceptor(formatCurrency)\nview.registerCellContentInterceptor(markOverdue)',
    after:
      'const currency = view.registerCellContentInterceptor(formatCurrency)\ncurrency.dispose()\nview.registerCellContentInterceptor(markOverdue)',
  },
  U10033: {
    api: 'IUndoRedoService',
    zh: {
      title: '撤销批处理嵌套',
      why: '同一文档还有未结束的撤销分组或批处理，不能启动新的批处理。',
      fix: '同一文档不能同时开始两次批处理。把一组修改放在同一批次内，通过 finally 释放句柄，确保提前返回或抛错后也能开始下一批。',
    },
    en: {
      title: 'Nested undo batch',
      why: 'Another batch or group is still open for this document.',
      fix: 'Share one batch for edits to the same unit. Dispose the handle in finally so an early return or exception cannot leave the next batch locked.',
    },
    checks: {
      zh: [
        '根据 unitId 找出外层批处理或撤销分组的起点。',
        '检查内部命令是否再次对同一文档开启批处理。如果是，让内部命令复用外层批次。',
        '在外层的 finally 中调用句柄的 dispose()，覆盖正常返回和异常退出。',
      ],
      en: [
        'Use unitId to locate the outer batch or undo group.',
        'Check whether a nested command opens another batch for that unit. Let nested commands share the outer batch.',
        'Call dispose() on the outer handle in finally so that it runs on both success and failure.',
      ],
    },
  },
  U10034: {
    api: 'IUndoRedoService.beginUndoRedoGroup',
    zh: {
      title: '撤销分组嵌套',
      why: '导入数据时已经打开撤销分组，又为格式化操作打开了第二个。同一文档不能嵌套撤销分组或批处理。',
      fix: '先结束当前分组或批处理，再调用 beginUndoRedoGroup。',
    },
    en: {
      title: 'Nested undo group',
      why: 'The import already has an open undo group when formatting starts another one. Undo groups and batches cannot be nested in one document.',
      fix: 'End the current group or batch before calling beginUndoRedoGroup.',
    },
    before:
      "const group = undo.beginUndoRedoGroup(id, 'Import sales')\nimportRows()\nundo.beginUndoRedoGroup(id, 'Format totals')\nformatTotals()",
    after:
      "const group = undo.beginUndoRedoGroup(id, 'Import sales')\ntry {\n  importRows()\n  formatTotals()\n} finally {\n  group.dispose()\n}",
  },
  U10035: {
    api: 'FUniver.addEvent',
    zh: {
      title: '缺少事件名或回调',
      why: 'addEvent 缺少事件名或回调。例如，传入 refreshTotals() 会立刻执行函数，若它没有返回值，addEvent 收到的就是 undefined。',
      fix: '按 addEvent(event, callback) 传入两个参数，检查事件常量是否存在。',
    },
    en: {
      title: 'Missing event or callback',
      why: 'The event name or callback is missing. Calling refreshTotals() immediately passes its return value to addEvent, which is undefined for a function that returns nothing.',
      fix: 'Check the event constant and supply a listener.',
    },
    before: 'univerAPI.addEvent(univerAPI.Event.CommandExecuted, refreshTotals())',
    after: 'univerAPI.addEvent(univerAPI.Event.CommandExecuted, refreshTotals)',
  },
  U10036: {
    en: {
      title: 'Univer plugin versions do not match',
      why: 'All Univer plugin packages in a project must have exactly the same version number. The @univerjs/icons package is versioned independently and can use a different version.',
      outcome:
        'Univer reports the mismatch and continues registration checks. A plugin that registers successfully may still be incompatible at runtime.',
      fix: 'Run npm ls --all or pnpm list --depth Infinity. Compare the installed versions of all @univerjs/* and @univerjs-pro/* plugins, including those brought in by presets or other packages. In package.json, pin all plugins and presets to the same exact version, then reinstall dependencies.',
    },
    zh: {
      title: 'Univer 插件包版本不一致',
      why: '同一项目中，所有 Univer 插件包的版本号必须彼此完全一致。@univerjs/icons 使用独立的版本号，可以与插件包不同。',
      outcome: 'Univer 报告版本差异后继续执行注册校验。即使注册成功，插件在运行时仍可能出现兼容性问题。',
      fix: '在项目目录运行 npm ls --all 或 pnpm list --depth Infinity，对比 @univerjs/* 和 @univerjs-pro/* 下所有插件包的实际安装版本，包括预设和其他包间接引入的插件。在 package.json 中将所有插件和预设锁定到同一个版本，然后重新安装依赖。',
    },
    api: 'package.json',
    language: 'json',
    before: `{
  "dependencies": {
    "@univerjs/sheets": "1.7.0",
    "@univerjs/sheets-filter": "1.6.0",
    "@univerjs/icons": "1.54.0"
  }
}`,
    after: `{
  "dependencies": {
    "@univerjs/sheets": "1.7.0",
    "@univerjs/sheets-filter": "1.7.0",
    "@univerjs/icons": "1.54.0"
  }
}`,
  },
  U11001: {
    en: {
      title: 'Range out of bounds',
      why: 'The start index is negative or the last cell falls outside the sheet. Both end indices are inclusive.',
      fix: 'Count rows and columns from zero. On a sheet with 100 rows, row 99 contains A100. Use getMaxRows() and getMaxColumns() to check the last cell.',
    },
    zh: {
      title: '工作表范围越界',
      why: '起始行列下标为负，或结束单元格超出工作表边界。结束行和结束列也包含在范围内。',
      fix: '行列下标从 0 开始。工作表有 100 行时，A100 的行下标是 99。用 getMaxRows() 和 getMaxColumns() 检查最后一个单元格。',
    },
    api: 'FWorksheet.getRange',
    before: 'const lastRow = sheet.getMaxRows()\nsheet.getRange(lastRow, 0)',
    after: 'const lastRow = sheet.getMaxRows() - 1\nsheet.getRange(lastRow, 0)',
  },
  U11002: {
    api: 'FRange.activateAsCurrentCell',
    zh: {
      title: '当前单元格只能有一个',
      why: 'activateAsCurrentCell 收到的范围包含多个单元格。',
      fix: "先从范围中选出一个单元格，例如 getRange('B2')，再将它设为当前单元格。",
    },
    en: {
      title: 'Select a single current cell',
      why: 'The range contains more than one cell.',
      fix: "Select a single cell, for example getRange('B2'), before calling activateAsCurrentCell.",
    },
    before: "sheet.getRange('A1:B2').activateAsCurrentCell()",
    after: "sheet.getRange('A1').activateAsCurrentCell()",
  },
  U11003: {
    api: 'FRange.autoFill',
    zh: {
      title: '填充目标未包含源区域',
      why: 'autoFill 的目标区域没有完整包含源区域。',
      fix: '把源区域也算进目标范围。例如从 A1:A2 继续填到 A5，目标传 A1:A5。',
    },
    en: {
      title: 'The fill target excludes the source',
      why: 'Part or all of the source lies outside the fill target.',
      fix: 'Include the starting cells in the destination range.',
    },
    before: "sheet.getRange('A1').autoFill(sheet.getRange('A2:A5'))",
    after: "sheet.getRange('A1').autoFill(sheet.getRange('A1:A5'))",
  },
  U11004: {
    api: 'FRange.autoFill',
    zh: {
      title: '一次只能沿一个方向填充',
      why: 'autoFill 的目标区域向多个方向扩展。',
      fix: '一次只沿一个方向填充。例如从 A1 向下填到 A5 时，目标传 A1:A5。',
    },
    en: {
      title: 'Auto-fill extends in multiple directions',
      why: 'The destination expands the source in two or more directions.',
      fix: 'Extend only one edge at a time. To fill down from A1 through A5, use A1:A5 as the destination.',
    },
    before: "sheet.getRange('A1').autoFill(sheet.getRange('A1:B5'))",
    after: "sheet.getRange('A1').autoFill(sheet.getRange('A1:A5'))",
  },
  U11005: {
    api: 'FDefinedName.toBuilder',
    zh: {
      title: '定义名称缺少工作簿 ID',
      why: '将定义名称转换为构建器时，缺少所属工作簿的 ID。',
      fix: '从工作簿读取已定义的名称时，用 workbook.getDefinedName(name) 取得对象。自行组装或导入定义时，将 unitId 设为名称所属工作簿的 ID，避免只复制 name 和 formulaOrRefString。',
    },
    en: {
      title: 'The defined name has no workbook ID',
      why: 'The builder cannot resolve the workbook that owns the name.',
      fix: "For an existing name, use workbook.getDefinedName(name). When importing a definition, preserve the owning workbook's unitId alongside name and formulaOrRefString.",
    },
    before:
      'const { name, formulaOrRefString } = importedName\nconst params = { name, formulaOrRefString }\ninjector.createInstance(FDefinedName, params).toBuilder()',
    after:
      'const { name, formulaOrRefString } = importedName\nconst builder = workbook.newDefinedNameBuilder()\n  .setName(name)\n  .setRef(formulaOrRefString)',
  },
  U11006: {
    api: 'AutoFillService.registerRule',
    zh: {
      title: '自动填充规则重复注册',
      why: '这种自动填充规则已经注册过。',
      fix: '按 type 检查所有自动填充规则。若要增加另一种策略，给它独立的 type。如果同一规则随组件反复挂载，把注册移到插件初始化阶段。',
    },
    en: {
      title: 'The auto-fill rule is already registered',
      why: 'A rule with this identity already exists.',
      fix: 'Compare the type of each rule. Give a distinct strategy its own type. If one rule is registered on every component mount, move registration to plugin initialization.',
    },
    before:
      "service.registerRule({ ...invoiceRule, type: 'serial' })\nservice.registerRule({ ...orderRule, type: 'serial' })",
    after:
      "service.registerRule({ ...invoiceRule, type: 'serial' })\nservice.registerRule({ ...orderRule, type: 'order-number' })",
  },
  U11007: {
    api: 'FRange.setHorizontalAlignment',
    zh: {
      title: '不支持该对齐方式',
      why: '对齐方式与设置方向不匹配。',
      fix: '水平对齐可传 left、center 或 normal，垂直对齐可传 top、middle 或 bottom。',
    },
    en: {
      title: 'Unsupported cell alignment',
      why: 'The supplied direction is invalid for the selected axis.',
      fix: 'Use a horizontal value such as center or a vertical value such as middle.',
    },
    before: "range.setHorizontalAlignment('middle')",
    after: "range.setHorizontalAlignment('center')",
  },
  U11008: {
    api: 'FRange.setValue',
    zh: {
      title: '无法识别单元格值',
      why: '调用方没有提供单元格值。常见情况是读取了不存在的对象属性，得到 undefined。',
      fix: '检查传给 setValue 或 setValueForCell 的值，特别是从空数组或不存在的字段读取的结果。写入数字可传 123，跳过缺失值时用显式判断保留 0 和 false。',
    },
    en: {
      title: 'Unsupported cell value',
      why: 'No cell value was supplied. Reading a missing property can pass undefined into the cell setter.',
      fix: 'Check for null or undefined, especially after a lookup. Pass a supported scalar or ICellData. When skipping absent values, preserve valid values such as 0 and false.',
    },
    before: 'const row = { total: 0 }\nrange.setValue(row.amount)',
    after: 'const row = { total: 0 }\nrange.setValue(row.total)',
  },
  U11009: {
    api: 'FRange.setFontLine',
    zh: {
      title: '不支持该文字装饰',
      why: 'setFontLine 无法识别指定的文字装饰。',
      fix: "下划线传 'underline'，删除线传 'line-through'，取消装饰传 'none'，重置传 null。",
    },
    en: {
      title: 'Unsupported text decoration',
      why: 'The font line value is not recognized.',
      fix: 'Use underline, line-through, none or null.',
    },
    before: "range.setFontLine('strike')",
    after: "range.setFontLine('line-through')",
  },
  U11010: {
    api: 'FRange.setFontStyle',
    zh: {
      title: '不支持该字形',
      why: 'setFontStyle 无法识别指定的字形。',
      fix: "斜体传 'italic'，常规字形传 'normal'，重置传 null。",
    },
    en: {
      title: 'Unsupported font style',
      why: 'The style is neither italic nor normal.',
      fix: 'Use setFontWeight for bold and setFontStyle for italic.',
    },
    before: "range.setFontStyle('oblique')",
    after: "range.setFontStyle('italic')",
  },
  U11011: {
    api: 'FRange.setFontWeight',
    zh: {
      title: '不支持该字重',
      why: 'setFontWeight 无法识别指定的字重。',
      fix: "加粗传 'bold'，常规字重传 'normal'，重置传 null。这里不接受 CSS 数字字重。",
    },
    en: {
      title: 'Unsupported font weight',
      why: 'The requested weight is invalid.',
      fix: "Pass 'bold' or 'normal' as a string. Use null to reset the weight. CSS numeric weights are not accepted.",
    },
    before: 'range.setFontWeight(700)',
    after: "range.setFontWeight('bold')",
  },
  U11012: {
    api: 'FWorksheet.setHiddenState',
    zh: {
      title: '工作表可见状态无效',
      why: 'setHiddenState 收到了不支持的工作表可见状态。',
      fix: '使用 WorksheetHiddenState 中的 VISIBLE、HIDDEN 或 VERY_HIDDEN。',
    },
    en: {
      title: 'Invalid worksheet visibility',
      why: 'The supplied value is outside WorksheetHiddenState.',
      fix: 'Use VISIBLE, HIDDEN or VERY_HIDDEN from the enum.',
    },
    before: "sheet.setHiddenState('hidden')",
    after: 'sheet.setHiddenState(WorksheetHiddenState.HIDDEN)',
  },
  U11013: {
    api: 'FWorksheet.getRange',
    zh: {
      title: '无法确定区域地址',
      why: 'getRange 无法根据参数确定单元格区域。',
      fix: "传入 A1 地址、范围对象，或同时传入行和列。例如 getRange('A1') 与 getRange(0, 0) 都指向首格。",
    },
    en: {
      title: 'Invalid worksheet range arguments',
      why: 'The arguments do not identify a range.',
      fix: 'Supply an A1 address, a range object or both row and column indices.',
    },
    before: 'const headerRow = 0\nsheet.getRange(headerRow)',
    after: 'const headerRow = 0\nsheet.getRange(headerRow, 0)',
  },
  U11014: {
    api: 'FWorksheet.insertRowsAfter',
    zh: {
      title: '插入行数必须为正整数',
      why: '要插入的行数必须是正整数。如果没有已付款的订单，筛选结果的长度是 0。',
      fix: '插入一行时传 1。如果没有行需要插入，跳过这次调用。',
    },
    en: {
      title: 'Invalid row insertion count',
      why: 'The insertion count must be a positive integer. If no orders have been paid, the filtered list has length zero.',
      fix: 'Skip empty insertions and pass the number of rows to create.',
    },
    before: 'const rows = orders.filter(order => order.paid)\nsheet.insertRowsAfter(0, rows.length)',
    after:
      'const rows = orders.filter(order => order.paid)\nif (rows.length > 0) {\n  sheet.insertRowsAfter(0, rows.length)\n}',
  },
  U11015: {
    api: 'UniverSheetsPlugin',
    zh: {
      title: '工作表行间距无效',
      why: '创建首个工作簿时，Sheets 插件读取到负数或非有限数的 textLineGap。',
      fix: '把 textLineGap 设为非负有限数。不需要额外间距时传 0。',
    },
    en: {
      title: 'Invalid sheet text line gap',
      why: 'When the first workbook starts the Sheets plugin, textLineGap is negative or non-finite.',
      fix: 'Use a finite non-negative textLineGap.',
    },
    before:
      'const lineHeight = 14\nconst fontSize = 16\nuniver.registerPlugin(UniverSheetsPlugin, {\n  textLineGap: lineHeight - fontSize,\n})\nuniver.createUnit(UniverInstanceType.UNIVER_SHEET, {})',
    after:
      'const lineHeight = 14\nconst fontSize = 16\nuniver.registerPlugin(UniverSheetsPlugin, {\n  textLineGap: Math.max(0, lineHeight - fontSize),\n})\nuniver.createUnit(UniverInstanceType.UNIVER_SHEET, {})',
  },
  U11016: {
    api: 'FRange.offset',
    zh: {
      title: '偏移后超出工作表上边界或左边界',
      why: '偏移后的区域越过了工作表的上边界或左边界。例如，当前单元格在第一行，向上偏移一行就会越界。',
      fix: '减小向上或向左的偏移量，保证起止行列下标都不小于 0。',
    },
    en: {
      title: 'Range offset creates a negative coordinate',
      why: 'The offset crosses the top or left edge of the sheet. For example, there is no previous row when the active cell is in row 1.',
      fix: 'Reduce the negative offset or start farther inside the sheet.',
    },
    before: 'const current = sheet.getRange(activeAddress)\ncurrent.offset(-1, 0)',
    after: 'const current = sheet.getRange(activeAddress)\nif (current.getRow() > 0) {\n  current.offset(-1, 0)\n}',
  },
  U11017: {
    api: 'FWorksheet.setActiveRange',
    zh: {
      title: '活动区域属于另一张工作表',
      why: '传给 setActiveRange 的区域属于另一张工作表。',
      fix: '在目标工作表上调用 getRange，再把结果传给同一张表的 setActiveRange。',
    },
    en: {
      title: 'The active range belongs to another sheet',
      why: 'The range and target worksheet have different owners.',
      fix: 'Get the range from the worksheet you are activating.',
    },
    before: "sheet.setActiveRange(otherSheet.getRange('A1'))",
    after: "sheet.setActiveRange(sheet.getRange('A1'))",
  },
  U11018: {
    api: 'FWorksheet.insertRowsAfter',
    zh: {
      title: '插入位置超出工作表行数',
      why: '插入行时指定的参照行不存在。',
      fix: 'rowIndex 必须是整数，从 0 开始。表中有 100 行时，可选的参照行是 0 到 99。',
    },
    en: {
      title: 'Row insertion index is out of bounds',
      why: 'The reference row does not exist.',
      fix: 'Use a zero-based integer below the row count.',
    },
    before: 'const lastRow = sheet.getMaxRows()\nsheet.insertRowsAfter(lastRow, 1)',
    after: 'const lastRow = sheet.getMaxRows() - 1\nsheet.insertRowsAfter(lastRow, 1)',
  },
  U11019: {
    api: 'FWorksheetPermission.protectRanges',
    zh: {
      title: '缺少区域保护配置',
      why: '筛选掉未启用的保护规则后，可能没有配置可提交。protectRanges 至少需要一项配置。',
      fix: '至少提供一项保护配置。没有区域需要保护时跳过调用。',
    },
    en: {
      title: 'No protection rules supplied',
      why: 'Filtering out disabled rules can leave an empty list. protectRanges requires at least one configuration.',
      fix: 'Pass at least one configuration or skip the operation.',
    },
    before:
      'const configs = rules.filter(rule => rule.enabled).map(rule => rule.config)\nawait permissions.protectRanges(configs)',
    after:
      'const configs = rules.filter(rule => rule.enabled).map(rule => rule.config)\nif (configs.length > 0) {\n  await permissions.protectRanges(configs)\n}',
  },
  U11020: {
    api: 'FRangeProtectionRule.updateRanges',
    zh: {
      title: '保护区域列表为空',
      why: 'updateRanges 收到了空的区域列表。',
      fix: '至少传入一个区域。如果要移除保护规则，单独执行移除操作。',
    },
    en: {
      title: 'No ranges supplied for protection',
      why: 'An existing rule cannot be updated with an empty range list.',
      fix: 'Supply a range or explicitly remove the rule.',
    },
    before: 'const ranges = addresses.map(address => sheet.getRange(address))\nawait rule.updateRanges(ranges)',
    after:
      'const ranges = addresses.map(address => sheet.getRange(address))\nif (ranges.length > 0) {\n  await rule.updateRanges(ranges)\n}',
  },
  U11021: {
    api: 'FRangeProtectionRule.setPoint',
    zh: {
      title: '区域权限点无效',
      why: 'setPoint 收到的权限点不适用于单元格区域。',
      fix: '从 RangePermissionPoint 中选择要设置的权限点。',
    },
    en: {
      title: 'Invalid range permission point',
      why: 'The permission point does not apply to cell ranges.',
      fix: 'Choose a member of RangePermissionPoint.',
    },
    before: 'await rule.setPoint(WorkbookPermissionPoint.Edit, false)',
    after: 'await rule.setPoint(RangePermissionPoint.Edit, false)',
  },
  U11022: {
    api: 'FWorkbookPermission.setPoint',
    zh: {
      title: '工作簿权限点无效',
      why: 'setPoint 收到的权限点不适用于工作簿。',
      fix: '从 WorkbookPermissionPoint 中选择要设置的权限点。',
    },
    en: {
      title: 'Invalid workbook permission point',
      why: 'The permission point does not apply to a workbook.',
      fix: 'Choose a member of WorkbookPermissionPoint.',
    },
    before: 'await workbook.getWorkbookPermission().setPoint(WorksheetPermissionPoint.Edit, false)',
    after: 'await workbook.getWorkbookPermission().setPoint(WorkbookPermissionPoint.Edit, false)',
  },
  U11023: {
    api: 'FWorksheetPermission.setPoint',
    zh: {
      title: '工作表权限点无效',
      why: 'setPoint 收到的权限点不适用于工作表。',
      fix: '从 WorksheetPermissionPoint 中选择要设置的权限点。',
    },
    en: {
      title: 'Invalid worksheet permission point',
      why: 'The permission point does not apply to a worksheet.',
      fix: 'Choose a member of WorksheetPermissionPoint.',
    },
    before:
      'const permissions = sheet.getWorksheetPermission()\nawait permissions.protect()\nawait permissions.setPoint(WorkbookPermissionPoint.Edit, false)',
    after:
      'const permissions = sheet.getWorksheetPermission()\nawait permissions.protect()\nawait permissions.setPoint(WorksheetPermissionPoint.Edit, false)',
  },
  U11101: {
    api: 'FRange.getCell',
    zh: {
      title: '工作表布局尚未就绪',
      why: '这里的 getCell() 需要渲染器计算的单元格坐标。工作表已经存在时，它的布局仍可能尚未创建，例如刚切换了工作表或正在无界面环境中执行。',
      fix: '如果只需要单元格内容，改用 getValue()。若要为浮层等界面元素定位，等目标工作表完成渲染后再读取几何信息。',
    },
    en: {
      title: 'Cell layout is unavailable',
      why: 'This getCell() call needs pixel coordinates. A worksheet can exist before it has a rendered layout, such as immediately after switching sheets or in a headless process.',
      fix: 'Use getValue() if you only need the cell contents. For positioning an overlay, wait for the target sheet to finish rendering.',
    },
    checks: {
      zh: [
        '确认已经加载表格 UI 和渲染插件。纯计算环境没有像素坐标。',
        '用 workbook.setActiveSheet(sheet) 激活目标工作表。切换后等待该表完成布局，别在创建工作表的同一段同步代码中马上读取。',
        '从该表重新取得 range。需要像素坐标时调用 getCell()，只读单元格内容时调用 getValue()。',
      ],
      en: [
        'Check that the sheets UI and rendering plugins are loaded. A headless calculation has no pixel coordinates.',
        'Activate the target with workbook.setActiveSheet(sheet). Wait for that sheet to render before asking for coordinates.',
        'Get the range from that sheet again. Use getCell() for geometry and getValue() when you only need the value.',
      ],
    },
  },
  U11102: {
    api: 'SheetClipboardService.addClipboardHook',
    zh: {
      title: '剪贴板钩子 ID 重复',
      why: '传给 addClipboardHook 的 id 已被另一个钩子使用。',
      outcome: '剪贴板服务保留原钩子，跳过新钩子。调用本次返回对象的 dispose() 也不会移除原钩子。',
      fix: '检查 addClipboardHook 的调用位置。不同钩子要使用不同的 id，重新挂载前先释放旧注册。',
    },
    en: {
      title: 'Duplicate clipboard hook ID',
      why: 'Another clipboard hook already uses the ID passed to addClipboardHook.',
      outcome:
        'The clipboard service keeps the original hook and skips the new one. Calling dispose() on the returned handle leaves the original hook in place.',
      fix: 'Give each hook a distinct ID and dispose old registrations before remounting.',
    },
    before:
      "clipboard.addClipboardHook({ ...copyHook, id: 'sales.copy' })\nclipboard.addClipboardHook({ ...pasteHook, id: 'sales.copy' })",
    after:
      "clipboard.addClipboardHook({ ...copyHook, id: 'sales.copy' })\nclipboard.addClipboardHook({ ...pasteHook, id: 'sales.paste' })",
  },
  U11201: {
    api: 'DocLayoutExecutorService.register',
    zh: {
      title: '文档排版执行器重复注册',
      why: '文档排版服务已经注册过执行器。',
      fix: '检查哪里调用了 register。启用 UniverDocsLayoutWorkerPlugin 时，它会自行注册执行器。若需切换自定义执行器，先释放旧注册。',
    },
    en: {
      title: 'A document layout executor is already registered',
      why: 'Two executors target the same layout service.',
      fix: 'UniverDocsLayoutWorkerPlugin registers its own executor. Check for an additional register call. Dispose the first registration before replacing a custom executor.',
    },
    before: 'layout.register(first)\nlayout.register(second)',
    after: 'const sub = layout.register(first)\nsub.dispose()\nlayout.register(second)',
  },
  U11202: {
    api: 'DocLayoutExecutorService.stepLayout',
    zh: {
      title: '文档排版执行器尚未注册',
      why: '开始文档排版时还没有注册执行器。',
      fix: '在开始分步排版之前注册执行器。若本来就启用了排版 Worker，先检查它是否初始化失败或已被释放。调用 getExecutor() 返回空值时不要继续发送任务。',
    },
    en: {
      title: 'Missing document layout executor',
      why: 'Layout started before registration.',
      fix: 'Register the executor before requesting a layout step. If the worker plugin is already enabled, check for a failed setup or an early disposal. Do not submit work when getExecutor() returns no executor.',
    },
    before: 'await layout.stepLayout(request)',
    after: 'const registration = layout.register(executor)\nawait layout.stepLayout(request)',
  },
  U11203: {
    api: 'UniverDocsLayoutWorkerPlugin.fontFaces',
    zh: {
      title: '缺少排版字体名称或来源',
      why: '加载排版字体时，字体名称或来源为空。导入字体配置时，如果只保留了 name，加载器就读不到必需的 family。',
      fix: '逐项检查 fontFaces。family 和字符串形式的 source 去掉空格后都不能是空串。若 source 是二进制字体数据，检查 byteLength 是否大于 0。',
    },
    en: {
      title: 'Missing font family or source',
      why: 'The font family or source is empty. A font manifest may use name, but the layout loader expects family.',
      fix: 'Check each fontFaces entry. Neither the trimmed family nor a string source can be empty. For binary fonts, check that byteLength is positive.',
    },
    before:
      "const font = { name: 'Inter', source: fontData }\nawait loader.load([{ family: font.family ?? '', source: font.source }])",
    after:
      "const font = { name: 'Inter', source: fontData }\nawait loader.load([{ family: font.name, source: font.source }])",
  },
  U11204: {
    api: 'UniverDocsLayoutWorkerPlugin',
    zh: {
      title: '排版请求超时时间无效',
      why: '把 requestTimeoutMs 设为 0 并不能关闭超时检查。排版 Worker 只接受大于 0 的有限毫秒数。',
      fix: 'requestTimeoutMs 使用毫秒，必须是大于 0 的有限数。例如 5 秒传 5000。',
    },
    en: {
      title: 'Invalid layout request timeout',
      why: 'A requestTimeoutMs of zero does not disable timeouts. The layout worker requires a positive, finite duration in milliseconds.',
      fix: 'Set requestTimeoutMs to a positive, finite number of milliseconds. For a five-second timeout, use 5000.',
    },
    before:
      'univer.registerPlugin(UniverDocsPlugin)\nuniver.registerPlugin(UniverDocsLayoutWorkerPlugin, {\n  workerFactory,\n  requestTimeoutMs: 0,\n})',
    after:
      'univer.registerPlugin(UniverDocsPlugin)\nuniver.registerPlugin(UniverDocsLayoutWorkerPlugin, {\n  workerFactory,\n  requestTimeoutMs: 5000,\n})',
  },
  U11205: {
    api: 'UniverDocsLayoutWorkerPlugin.workerFactory',
    zh: {
      title: '文档排版协议版本不一致',
      why: '主线程与文档排版 Worker 使用了不同的协议版本。',
      fix: '用相同版本的排版代码构建两端，确保 workerFactory 指向同一次构建的文件。不要手动覆盖握手返回的版本号。',
    },
    en: {
      title: 'Layout worker protocol mismatch',
      why: 'The worker and client implement different protocol versions.',
      fix: 'Build the client and worker from matching layout code. Point workerFactory at the artifact from that build. Keep the protocol version supplied by the implementation.',
    },
    checks: {
      zh: [
        '从浏览器的网络面板找出 workerFactory 实际加载的脚本地址，确认它来自本次发布。',
        '核对主应用与 Worker 构建时锁定的 @univerjs/docs 版本。不同构建任务可能使用了不同的锁文件。',
        '重新构建并一起部署两个入口。给 Worker 文件名加上内容哈希，再刷新页面验证。',
      ],
      en: [
        'In the browser network panel, locate the actual script URL used by workerFactory and verify the deployed build.',
        'Compare the locked @univerjs/docs versions used by the app and the worker. Check for separate lockfiles.',
        'Rebuild and deploy both entries together. Use a content hash in the worker filename and reload the page.',
      ],
    },
  },
  U11206: {
    api: 'UniverDocsLayoutWorkerPlugin',
    zh: {
      title: '缺少排版 Worker 工厂',
      why: '启用文档排版 Worker 时没有提供创建 Worker 的函数。',
      fix: '在插件配置中传入 workerFactory，让它创建并返回排版 Worker。',
    },
    en: {
      title: 'Missing layout worker factory',
      why: 'The plugin cannot create its worker.',
      fix: 'Supply a factory returning a fresh Worker.',
    },
    before:
      'univer.registerPlugin(UniverDocsPlugin)\nuniver.registerPlugin(UniverDocsLayoutWorkerPlugin, {\n  requestTimeoutMs: 5000,\n})',
    after:
      "univer.registerPlugin(UniverDocsPlugin)\nuniver.registerPlugin(UniverDocsLayoutWorkerPlugin, {\n  requestTimeoutMs: 5000,\n  workerFactory: () => new Worker(workerURL, { type: 'module' }),\n})",
  },
  U11207: {
    api: 'UniverDocsLayoutWorkerPlugin.referenceLayoutId',
    zh: {
      title: '排版实现不一致',
      why: '排版 Worker 使用的参考布局与主线程指定的不一致。',
      fix: '主线程指定了引用排版实现时，Worker 必须加载同一实现并返回相同的 referenceLayoutId。检查脚本地址和实现注册，不能只把标识改成一样。',
    },
    en: {
      title: 'Layout provider mismatch',
      why: 'The worker advertises a different reference layout.',
      fix: 'A configured referenceLayoutId must identify the same implementation on both sides. Check which worker script is loaded and which provider it registers before changing the ID.',
    },
    checks: {
      zh: [
        '找到主线程传给插件的 referenceLayoutId。',
        '确认 workerFactory 没有加载不含引用排版支持的旧版脚本。',
        '对照 Worker 提供的引用排版实现和主线程的配置。更新不匹配的一端，再重新启动 Worker。',
      ],
      en: [
        'Locate the referenceLayoutId passed to the main-thread plugin.',
        'Check whether workerFactory loads an older worker without reference layout support.',
        'Compare the worker implementation with the client configuration. Update the mismatched side and restart the worker.',
      ],
    },
  },
  U11208: {
    api: 'FDocumentParagraph.findAllText',
    zh: {
      title: '查找文本为空',
      why: 'findAllText 收到了空的查找文本。',
      fix: '传入要查找的字符串。输入为空时跳过查找。',
    },
    en: {
      title: 'Empty text search',
      why: 'The search string is empty.',
      fix: 'Skip empty searches or enter text.',
    },
    before: 'const query = searchInput.value.trim()\nparagraph.findAllText(query)',
    after: 'const query = searchInput.value.trim()\nif (query) paragraph.findAllText(query)',
  },
  U11209: {
    api: 'FDocumentParagraph.findText',
    zh: {
      title: '匹配序号无效',
      why: '在第一处匹配上点击“上一个”时，直接把当前下标减 1 会得到 -1。findText 只接受非负整数。',
      fix: 'occurrence 从 0 开始。查找第一次匹配传 0，第二次传 1。',
    },
    en: {
      title: 'Invalid text occurrence',
      why: 'At the first match, subtracting one from the current index gives -1. findText only accepts non-negative integers.',
      fix: 'Count matches from zero. Check the number of matches after the search completes before choosing an index.',
    },
    before: "const previous = currentMatch - 1\nparagraph.findText('Note', { occurrence: previous })",
    after:
      "const previous = currentMatch - 1\nif (previous >= 0) {\n  paragraph.findText('Note', { occurrence: previous })\n}",
  },
  U11210: {
    api: 'FDocument.getTextRange',
    zh: {
      title: '文本范围超出正文',
      why: '文本范围的起止位置无效，或结束位置超过正文长度。',
      fix: '两个偏移量都要是整数，满足 0 ≤ startOffset ≤ endOffset ≤ 正文长度。结束位置不计入选区。',
    },
    en: {
      title: 'Text range is out of bounds',
      why: 'The offsets are reversed or fall outside the document body.',
      fix: 'Keep both offsets in the body and order them from start to end.',
    },
    before: 'const anchor = 4\nconst focus = 2\ndoc.getTextRange(anchor, focus)',
    after: 'const anchor = 4\nconst focus = 2\ndoc.getTextRange(Math.min(anchor, focus), Math.max(anchor, focus))',
  },
  U11211: {
    api: 'FDocumentSection.setColumnProperties',
    zh: {
      title: '分栏总宽度超过正文宽度',
      why: '所有分栏加上栏间留白后，超出了本节的可用宽度。',
      fix: '先从纸张宽度中减去左右边距。假如剩余 400 像素，栏宽 400 再加 20 像素留白就会超宽。把栏宽减到 380 即可。',
    },
    en: {
      title: 'Section columns exceed the content width',
      why: 'The sum of widths and trailing padding exceeds the space between margins.',
      fix: 'Subtract both margins from the page width first. If 400 pixels remain, a 400-pixel column plus 20 pixels of padding exceeds the limit. Reduce the width to 380.',
    },
    before:
      'const available = 400\nconst paddingEnd = 20\nsection.setColumnProperties([\n  { width: available, paddingEnd },\n])',
    after:
      'const available = 400\nconst paddingEnd = 20\nsection.setColumnProperties([\n  { width: available - paddingEnd, paddingEnd },\n])',
  },
  U11212: {
    api: 'FDocumentSection.setColumnProperties',
    zh: {
      title: '分栏宽度或留白无效',
      why: '栏宽或右侧留白不是非负有限数。例如，计算剩余空间时用正文宽度减去更大的栏宽，paddingEnd 就成了负数。',
      fix: '检查每栏的 width 和 paddingEnd。两者都必须是大于或等于 0 的有限数。',
    },
    en: {
      title: 'Invalid column dimensions',
      why: 'The column width or trailing space is negative or non-finite. Subtracting the wider column from the narrower content area gives a negative paddingEnd.',
      fix: 'Supply finite non-negative numbers for both width and paddingEnd on every column.',
    },
    before:
      'const columnWidth = 200\nconst contentWidth = 180\nsection.setColumnProperties([\n  { width: contentWidth, paddingEnd: contentWidth - columnWidth },\n])',
    after:
      'const columnWidth = 200\nconst contentWidth = 180\nsection.setColumnProperties([\n  { width: contentWidth, paddingEnd: columnWidth - contentWidth },\n])',
  },
  U11213: {
    api: 'FDocumentSection.setColumns',
    zh: {
      title: '分栏间距无效',
      why: '分栏间距不能为负。例如，可用宽度为 400，两栏各按 210 计算，剩余间距就成了 -20。',
      fix: '在 setColumns 的选项中把 gap 设为非负有限数。不留间隔时传 0。',
    },
    en: {
      title: 'Invalid section column gap',
      why: 'Column spacing cannot be negative. Subtracting two 210-unit columns from 400 units of available width leaves a gap of -20.',
      fix: 'Supply a non-negative finite gap.',
    },
    before:
      'const available = 400\nconst columnWidth = 210\nconst gap = available - 2 * columnWidth\nsection.setColumns(2, { gap })',
    after:
      'const available = 400\nconst columnWidth = 210\nconst gap = available - 2 * columnWidth\nsection.setColumns(2, { gap: Math.max(0, gap) })',
  },
  U11214: {
    api: 'FDocumentSection.setPageSetup',
    zh: {
      title: '页边距无效',
      why: '至少一侧页边距为负数或不是有限数。',
      fix: '逐项检查 marginTop、marginBottom、marginLeft、marginRight。无需留白的一侧可传 0。',
    },
    en: {
      title: 'Invalid page margins',
      why: 'One or more margins are negative or non-finite.',
      fix: 'Check all four margins and use finite non-negative values.',
    },
    before: "const marginTop = Number('20px')\nsection.setPageSetup({ marginTop })",
    after: "const marginTop = Number.parseFloat('20px')\nsection.setPageSetup({ marginTop })",
  },
  U11215: {
    api: 'FDocumentSection.setPageSetup',
    zh: {
      title: '页面方向无效',
      why: 'pageOrient 指定的页面方向无法识别。',
      fix: '传入 PageOrientType 中的有效成员，检查是否误传了显示用文字。',
    },
    en: {
      title: 'Invalid page orientation',
      why: 'The supplied orientation is not a PageOrientType value.',
      fix: 'Pass the enum member for your desired orientation.',
    },
    before: "section.setPageSetup({ pageOrient: 'portrait' })",
    after: 'section.setPageSetup({ pageOrient: PageOrientType.PORTRAIT })',
  },
  U11216: {
    api: 'FDocumentSection.setPageSetup',
    zh: {
      title: '起始页码无效',
      why: '起始页码必须是正整数。',
      fix: '从第一页开始编号时，将 pageNumberStart 设为 1。',
    },
    en: {
      title: 'Invalid starting page number',
      why: 'The first page number is not a positive integer.',
      fix: 'Start numbering at one or a higher integer.',
    },
    before: 'const firstPageIndex = 0\nsection.setPageSetup({ pageNumberStart: firstPageIndex })',
    after: 'const firstPageIndex = 0\nsection.setPageSetup({ pageNumberStart: firstPageIndex + 1 })',
  },
  U11217: {
    api: 'FDocumentSection.setPageSetup',
    zh: {
      title: '页面尺寸无效',
      why: '页面宽高必须是有限正数。在预览容器显示之前读取 clientWidth，得到的宽度可能为 0。',
      fix: '检查 pageSize.width 和 pageSize.height，指定的值必须是大于 0 的有限数。',
    },
    en: {
      title: 'Invalid page size',
      why: 'Both page dimensions must be positive and finite. Reading clientWidth before the preview is visible can yield zero.',
      fix: 'Set both dimensions to finite positive numbers.',
    },
    before: 'const width = preview.clientWidth\nsection.setPageSetup({ pageSize: { width, height: 800 } })',
    after:
      'const width = preview.clientWidth\nif (width > 0) {\n  section.setPageSetup({ pageSize: { width, height: 800 } })\n}',
  },
  U11218: {
    api: 'FDocumentSection.setSectionType',
    zh: {
      title: '分节方式无效',
      why: 'setSectionType 收到了无法识别的分节类型。',
      fix: '从 SectionType 枚举中选择对应的分节方式。',
    },
    en: {
      title: 'Invalid section type',
      why: 'The section type is unknown.',
      fix: 'Pass a valid SectionType member.',
    },
    before: "section.setSectionType('page')",
    after: 'section.setSectionType(SectionType.NEXT_PAGE)',
  },
  U11219: {
    api: 'FDocumentSection.setColumns',
    zh: {
      title: '分栏分隔线类型无效',
      why: '分栏分隔线类型无效。',
      fix: 'separator 使用 ColumnSeparatorType 中的成员。不显示分隔线时可传 ColumnSeparatorType.NONE。',
    },
    en: {
      title: 'Invalid column separator',
      why: 'The requested separator is unknown.',
      fix: 'Choose a ColumnSeparatorType member or use NONE to hide it.',
    },
    before: "section.setColumns(2, { separator: 'none' })",
    after: 'section.setColumns(2, { separator: ColumnSeparatorType.NONE })',
  },
  U11220: {
    api: 'FDocumentSection.setPageSetup',
    zh: {
      title: '页边距占满正文区域',
      why: '应用页面尺寸和边距后，没有可用的正文区域。',
      fix: '确保页面宽高为有限正数。左右边距之和要小于页面宽度，上下边距之和要小于页面高度。',
    },
    en: {
      title: 'Page margins leave no content area',
      why: 'The margins consume all available width or height.',
      fix: 'Keep each opposing margin pair below the corresponding page dimension.',
    },
    before:
      'section.setPageSetup({\n  pageSize: { width: 600, height: 800 },\n  marginLeft: 300, marginRight: 300,\n})',
    after: 'section.setPageSetup({\n  pageSize: { width: 600, height: 800 },\n  marginLeft: 60, marginRight: 60,\n})',
  },
  U11221: {
    api: 'FDocumentSection.setColumns',
    zh: {
      title: '栏宽数量与分栏数不一致',
      why: '提供的栏宽数量与分栏数不同。',
      fix: 'options.widths 每栏对应一个值。例如分成两栏时，数组中要有两个宽度值。',
    },
    en: {
      title: 'Column width count mismatch',
      why: 'The widths array length differs from the number of columns.',
      fix: 'Supply exactly one entry in widths for each column. For two columns, provide two widths.',
    },
    before: 'const widths = [180]\nsection.setColumns(2, { widths })',
    after: 'const columnWidth = 180\nsection.setColumns(2, { widths: [columnWidth, columnWidth] })',
  },
  U11401: {
    api: 'HtmlToUDMService.use',
    zh: {
      title: '粘贴插件重复加载',
      why: '粘贴转换器已经加载过这个插件对象。',
      fix: '把 use(plugin) 从每次粘贴的处理函数移到转换器初始化处。已安装的插件会参与后续粘贴，无需再次传入。',
    },
    en: {
      title: 'Paste plugin already loaded',
      why: 'The converter already holds this plugin instance.',
      fix: 'Move use(plugin) out of the paste handler and into converter initialization. An installed plugin also handles subsequent pastes.',
    },
    before: 'for (const html of clipboardItems) {\n  HtmlToUDMService.use(plugin)\n  paste(html)\n}',
    after: 'HtmlToUDMService.use(plugin)\nfor (const html of clipboardItems) {\n  paste(html)\n}',
  },
  U11402: {
    api: 'ContextMenuService.registerContextMenuHandler',
    zh: {
      title: '右键菜单处理器已存在',
      why: '当前菜单已经有一个处理器。',
      fix: '如果要替换右键菜单处理器，先调用上次注册返回的 dispose()，再注册新的处理器。',
    },
    en: {
      title: 'Context menu handler already registered',
      why: 'The slot accepts only one handler.',
      fix: 'Dispose the existing context menu handler before registering its replacement.',
    },
    before: 'menu.registerContextMenuHandler(defaultMenu)\nmenu.registerContextMenuHandler(sheetMenu)',
    after:
      'const registration = menu.registerContextMenuHandler(defaultMenu)\nregistration.dispose()\nmenu.registerContextMenuHandler(sheetMenu)',
  },
  U11403: {
    api: 'ComponentManager.register',
    zh: {
      title: '组件被重复替换',
      why: '同一个组件已经设置过替换实现。',
      fix: '按组件名查找带有 override: true 的注册。多个插件替换同一个组件时，只保留所需的实现。动态更换实现前先释放旧注册。',
    },
    en: {
      title: 'Duplicate component override',
      why: 'Multiple plugins override the same component.',
      fix: 'Look for registrations with override set to true under the same component name. Keep one override or dispose the current registration before replacing it.',
    },
    before:
      "manager.register('ReportPanel', ReportPanel, { override: true })\nmanager.register('ReportPanel', CompactPanel, { override: true })",
    after:
      "const panel = manager.register('ReportPanel', ReportPanel, { override: true })\npanel.dispose()\nmanager.register('ReportPanel', CompactPanel, { override: true })",
  },
  U11404: {
    api: 'DesktopLayoutService',
    zh: {
      title: '布局容器重复注册',
      why: '重复注册了同一个内容元素，或在布局已有根容器时又注册了根容器。',
      fix: '同一个内容元素只注册一次。重新注册前调用上一次返回的 dispose()。布局的根容器也只能注册一次。',
    },
    en: {
      title: 'Layout container already registered',
      why: 'The same content element was registered twice or the layout already had a root container.',
      fix: 'Register a content element once and dispose of its registration before reusing it. Register only one root container per layout.',
    },
    before: 'for (const tab of tabs) {\n  layout.registerContentElement(container)\n  mountTab(tab, container)\n}',
    after: 'layout.registerContentElement(container)\nfor (const tab of tabs) {\n  mountTab(tab, container)\n}',
  },
  U11405: {
    api: 'DesktopLayoutService.registerFocusHandler',
    zh: {
      title: '焦点处理器类型重复',
      why: '同一类型的焦点处理器已经注册过。',
      fix: '检查传给 registerFocusHandler 的 type。替换处理器前先释放已有注册。',
    },
    en: {
      title: 'Duplicate focus handler type',
      why: 'The layout already handles this focus type.',
      fix: 'Dispose the old handler or choose another type.',
    },
    before:
      'const type = UniverInstanceType.UNIVER_SHEET\nlayout.registerFocusHandler(type, focusGrid)\nlayout.registerFocusHandler(type, focusFormulaBar)',
    after:
      'const type = UniverInstanceType.UNIVER_SHEET\nconst previous = layout.registerFocusHandler(type, focusGrid)\nprevious.dispose()\nlayout.registerFocusHandler(type, focusFormulaBar)',
  },
  U11406: {
    api: 'FontService.addFont',
    zh: {
      title: '字体标识重复',
      why: '添加字体时，已有字体使用相同的 value。',
      fix: '修改已有字体请调用 updateFont。添加新字体时指定唯一的 value。',
    },
    en: {
      title: 'Font value already registered',
      why: 'Another font has the same value.',
      fix: 'Use updateFont to edit the existing entry or choose a distinct value.',
    },
    before: "fonts.addFont({ ...font, value: 'Inter' })\nfonts.addFont({ ...updated, value: 'Inter' })",
    after: "fonts.addFont({ ...font, value: 'Inter' })\nfonts.updateFont('Inter', changes)",
  },
  U11407: {
    api: 'UnitPresenceUIAdapterRegistry.register',
    zh: {
      title: '在线状态适配器重复注册',
      why: '这个单元类型已经有负责显示在线用户的适配器。',
      fix: '核对适配器的 unitType，同一类型只注册一个在线状态适配器。',
    },
    en: {
      title: 'Duplicate presence UI adapter',
      why: 'Two adapters target the same unit type.',
      fix: 'Register one presence adapter per unit type.',
    },
    before: 'registry.register(defaultSheetPresence)\nregistry.register(sheetPresence)',
    after: 'registry.register(sheetPresence)',
  },
  U11408: {
    api: 'FontService.updateFont',
    zh: {
      title: '待更新的字体未注册',
      why: 'updateFont 找不到指定的字体。',
      fix: '使用 addFont 注册时的 value 查找。新字体需要先调用 addFont。',
    },
    en: {
      title: 'Font to update was not found',
      why: 'No registered font matches the lookup value.',
      fix: 'Register new fonts with addFont and reuse their exact value for updates.',
    },
    before: "fonts.updateFont('Inter', changes)",
    after: "fonts.addFont({ ...font, value: 'Inter' })\nfonts.updateFont('Inter', changes)",
  },
  U11409: {
    api: 'ComponentManager.setHandler',
    zh: {
      title: '缺少组件框架处理器',
      why: '渲染组件时，组件管理器找不到对应框架的处理器。',
      fix: '检查组件注册选项里的 framework 字符串，确认它与 setHandler 的第一个参数完全一致。在调用 get 取得组件前注册处理器。使用官方 Vue 适配器时，框架名为 vue3。',
    },
    en: {
      title: 'Missing framework handler',
      why: 'The component framework has no rendering handler.',
      fix: "Match the component's framework string to the first argument of setHandler. Set the handler before resolving the component. The Vue adapter uses the key vue3.",
    },
    before: "manager.register('Panel', Panel, { framework })\nmanager.get('Panel')",
    after:
      "manager.setHandler(framework, wrapComponent)\nmanager.register('Panel', Panel, { framework })\nmanager.get('Panel')",
  },
  U11410: {
    api: 'DropdownMenuWrapper',
    zh: {
      title: '功能区下拉菜单项缺少标题',
      why: '功能区渲染 insert 下拉菜单时，发现可见的菜单项缺少 title。',
      fix: '检查 menuItemFactory 的每个返回分支，给菜单项设置非空的 title。示例中的 menu.insert 需要在语言包中定义。',
    },
    en: {
      title: 'A ribbon dropdown item has no title',
      why: 'The ribbon tried to display an item without a title in the insert dropdown.',
      fix: 'Return a non-empty title from every branch of menuItemFactory. Define menu.insert in the active locale.',
    },
    before:
      "menus.appendRootMenu({\n  insert: {\n    row: {\n      menuItemFactory: () => ({\n        id: 'sales.insert-row',\n        type: MenuItemType.BUTTON,\n      }),\n    },\n  },\n})",
    after:
      "menus.appendRootMenu({\n  insert: {\n    row: {\n      menuItemFactory: () => ({\n        id: 'sales.insert-row',\n        type: MenuItemType.BUTTON,\n        title: 'menu.insert',\n      }),\n    },\n  },\n})",
  },
  U11411: {
    api: 'ShortcutPanel',
    zh: {
      title: '快捷键分组缺少标题',
      why: '为快捷键指定了 group，却没有提供 groupTitle。打开快捷键面板时，面板无法显示这个分组的标题。',
      fix: '为带 group 的快捷键提供 groupTitle，并在语言包中定义这个标题。',
    },
    en: {
      title: 'Shortcut group title is missing',
      why: 'The shortcut has a group but no groupTitle. The missing title is detected when the shortcuts panel opens.',
      fix: 'Supply groupTitle for each grouped shortcut and define its label in the locale resources.',
    },
    before: "shortcuts.registerShortcut({\n  id: 'sales.open', binding: KeyCode.A,\n  group: '1_nav',\n})",
    after:
      "shortcuts.registerShortcut({\n  id: 'sales.open', binding: KeyCode.A,\n  group: '1_nav', groupTitle: 'shortcut.navigation',\n})",
  },
  U11412: {
    api: 'UniverVue3AdapterPlugin',
    zh: {
      title: '缺少 Vue 3 组件适配器',
      why: '注册 Vue 3 组件时还没有安装 Vue 3 的渲染适配器。',
      fix: '从 @univerjs/ui-adapter-vue3 导入 UniverVue3AdapterPlugin，并在注册 Vue 组件前让插件完成初始化。检查适配器和面板是否使用同一个 Univer 实例。',
    },
    en: {
      title: 'Vue 3 adapter is missing',
      why: 'A Vue component was registered before its rendering adapter.',
      fix: 'Import UniverVue3AdapterPlugin from @univerjs/ui-adapter-vue3. Let it initialize on the same Univer instance before registering the Vue component.',
    },
    before: "manager.register('Panel', VuePanel, { framework: 'vue3' })",
    after: "univer.registerPlugin(UniverVue3AdapterPlugin)\nmanager.register('Panel', VuePanel, { framework: 'vue3' })",
  },
  U11501: {
    api: 'Engine.mount',
    zh: {
      title: '渲染容器尚未挂载',
      why: '渲染引擎还没有挂载容器，却尝试监听尺寸变化或卸载容器。',
      fix: '挂载容器后再订阅 clientRect$。组件销毁时只卸载一次。',
    },
    en: {
      title: 'Render container is missing',
      why: 'The engine has no container to observe or detach.',
      fix: 'Attach the container before subscribing and detach it only once.',
    },
    before: 'const sub = engine.clientRect$.subscribe(resize)\nengine.mount(container)',
    after: 'engine.mount(container)\nconst sub = engine.clientRect$.subscribe(resize)',
  },
  U11502: {
    api: 'Hyphen.loadPattern',
    zh: {
      title: '断词规则尚未加载',
      why: '切换文档语言后，排版引擎尚未加载该语言的断词规则。',
      fix: '先加载目标语言的断词规则，再调用 hyphenate。',
    },
    en: {
      title: 'Hyphenation patterns are missing',
      why: 'After a language change, the layout engine has no hyphenation patterns for the new language.',
      fix: 'Wait for the language patterns to load before hyphenating.',
    },
    before: "const lang = 'fr'\nhyphen.hyphenate('développement', lang)",
    after: "const lang = 'fr'\nawait hyphen.loadPattern(lang)\nhyphen.hyphenate('développement', lang)",
  },
  U11503: {
    api: 'DocumentLayoutSession.start',
    zh: {
      title: '已应用页数无效',
      why: '启动排版会话时，appliedPageCount 不是非负安全整数。它表示本次排版可以沿用的已应用页数。',
      fix: '传入非负安全整数。还没有应用任何页面时传 0。',
    },
    en: {
      title: 'Invalid applied page count',
      why: 'The layout session received an invalid appliedPageCount. This count of previously applied pages must be a non-negative safe integer.',
      fix: 'Use zero before any page has been applied.',
    },
    before: 'const lastPageIndex = pages.length - 1\nsession.start({ appliedPageCount: lastPageIndex })',
    after: 'const lastPageIndex = pages.length - 1\nsession.start({ appliedPageCount: lastPageIndex + 1 })',
  },
  U11504: {
    api: 'maxMaterializedPages / maxPlaceholderPages',
    zh: {
      title: '排版发布页数上限无效',
      why: '分页发布上限必须是正的安全整数。如果一屏放不下一整页，按可见整页数向下取整就会得到 0。',
      fix: '检查 maxMaterializedPages 和 maxPlaceholderPages。两者都要用正的安全整数。如果不想设置上限，省略选项即可使用默认值。',
    },
    en: {
      title: 'Invalid layout publication limit',
      why: 'Page limits must be positive safe integers. Rounding down the number of visible pages gives zero when the viewport is shorter than one page.',
      fix: 'Use a positive safe integer for both maxMaterializedPages and maxPlaceholderPages. Omit an option to accept its default.',
    },
    before:
      'const visiblePages = Math.floor(viewportHeight / pageHeight)\nsession.shouldPublishPaginatedBatch(generation, viewport, {\n  maxMaterializedPages: visiblePages,\n})',
    after:
      'const visiblePages = Math.floor(viewportHeight / pageHeight)\nsession.shouldPublishPaginatedBatch(generation, viewport, {\n  maxMaterializedPages: Math.max(1, visiblePages),\n})',
  },
  U11505: {
    api: 'RenderUnit.addRenderDependencies',
    zh: {
      title: '渲染依赖必须提供类',
      why: 'addRenderDependencies 收到的依赖没有提供可实例化的类。',
      fix: '用 { useClass: Controller } 把渲染依赖绑定到具体的控制器类。',
    },
    en: {
      title: 'Invalid render unit dependency',
      why: 'addRenderDependencies received a dependency with no class to instantiate.',
      fix: 'Use { useClass: Controller } to bind the dependency to its controller class.',
    },
    before: 'render.addRenderDependencies([[Token, { useValue: controller }]])',
    after: 'render.addRenderDependencies([[Token, { useClass: Controller }]])',
  },
  U11506: {
    api: 'RenderManagerService.createRender',
    zh: {
      title: '无法创建次级渲染器',
      why: '无法创建次级渲染器。主渲染器可能尚未创建，或 renderId 已被占用。',
      fix: '先为目标 unitId 创建主渲染器，再选择一个没有被单元或其他渲染器使用的 renderId。',
    },
    en: {
      title: 'Cannot create a secondary renderer',
      why: 'The primary renderer is missing or the render ID is in use.',
      fix: 'Create the primary renderer first and choose an unused secondary ID.',
    },
    before: "renders.createRender(unitId, {}, 'preview')",
    after: "renders.createRender(unitId)\nrenders.createRender(unitId, {}, 'preview')",
  },
  U11601: {
    api: 'FFormula.buildReference',
    zh: {
      title: '跨文档引用缺少文档 ID',
      why: '创建跨文档公式引用时，缺少当前文档或来源文档的 ID。',
      fix: 'hostUnitId 填写公式所在工作簿的 ID，unit.unitId 填写数据来源文档的 ID。检查跨文档选择器有没有只返回工作表 ID 或显示名称。',
    },
    en: {
      title: 'External reference has no document ID',
      why: 'The source or destination document lacks a stable identity.',
      fix: 'Use the workbook containing the formula for hostUnitId. Set unit.unitId to the ID of the source document. A sheet ID or display name is insufficient.',
    },
    before: 'formula.buildReference({\n  unit: { ...source, unitId: sourceWorkbook.getId() },\n  target,\n})',
    after:
      'formula.buildReference({\n  hostUnitId: workbook.getId(),\n  unit: { ...source, unitId: sourceWorkbook.getId() },\n  target,\n})',
  },
  U11602: {
    api: 'FunctionService.getFunctionRegistrations',
    zh: {
      title: '公式函数工厂尚未注册',
      why: 'getFunctionRegistrations 会逐个检查已安装的函数。某个函数缺少工厂，或当前执行器与工厂登记的实例不同。',
      fix: '如果需要导出注册信息，用 registerFunctionFactories 提供 name 和 create。排查是否直接注册了执行器，或者后续又替换掉了原工厂创建的执行器。',
    },
    en: {
      title: 'Formula function factory is missing',
      why: 'The registry cannot export an installed executor. Its factory is missing or another instance has replaced the one created by the factory.',
      fix: 'For an exportable function, register its name and create callback together with registerFunctionFactories. Check for an executor installed directly or replaced after factory registration.',
    },
    before: "functions.registerExecutors(new Sum('SUM'))\nfunctions.getFunctionRegistrations()",
    after:
      "functions.registerFunctionFactories({\n  name: 'SUM', create: () => new Sum('SUM'),\n})\nfunctions.getFunctionRegistrations()",
  },
  U11603: {
    api: 'FunctionService.registerFunctionFactories',
    zh: {
      title: '工厂返回的函数名不一致',
      why: '工厂创建的公式函数与注册时声明的名称不同。',
      fix: '比较注册项的 name 和 create 返回对象的 name，大小写也要一致。假设 Sum 实例的 name 是 SUM，注册时就应传 SUM。',
    },
    en: {
      title: 'Formula factory name mismatch',
      why: 'The executor name differs from the name declared by the factory.',
      fix: 'Match the registration name to the executor name exactly, including case. If the Sum instance reports SUM, register it as SUM.',
    },
    before: "functions.registerFunctionFactories({\n  name: 'TOTAL', create: () => new Sum('SUM'),\n})",
    after: "functions.registerFunctionFactories({\n  name: 'SUM', create: () => new Sum('SUM'),\n})",
  },
  U11701: {
    api: 'IChannel.call',
    zh: {
      title: 'RPC 方法不存在',
      why: 'RPC 服务端没有提供要调用的方法。',
      fix: "假设服务端只公开了 read 方法，客户端就必须使用 channel.call('read')。先核对方法名，再确认主线程和 Worker 加载了相同版本的服务接口。",
    },
    en: {
      title: 'Unknown RPC method',
      why: 'The server does not expose the requested method.',
      fix: "If the server exposes read, call channel.call('read'). Check the method spelling and confirm both builds use the same interface.",
    },
    before: "await channel.call('load')",
    after: "await channel.call('read')",
  },
  U11702: {
    api: 'IChannel.subscribe',
    zh: {
      title: 'RPC 订阅方法不存在',
      why: 'RPC 服务端没有提供要订阅的方法。',
      fix: 'subscribe 会按传入的字符串查找服务端函数。如果服务端的方法名是 changes$，调用时必须包含末尾的 $。不要把一个 Observable 属性当作函数注册。',
    },
    en: {
      title: 'Unknown RPC subscription',
      why: 'The requested name does not identify an observable method.',
      fix: 'The name must match a callable server method. If it is named changes$, keep the trailing dollar sign. Expose a method returning an observable rather than an observable property.',
    },
    before: "channel.subscribe('changes')",
    after: "channel.subscribe('changes$')",
  },
  U11703: {
    api: 'ChannelClient.getChannel',
    zh: {
      title: 'RPC 客户端已释放',
      why: 'RPC 客户端已释放，无法再创建订阅。',
      fix: '清理回调时先取消订阅，再释放客户端。重建 Worker 后，从新的客户端重新取得 channel，旧对象仍指向已释放的连接。',
    },
    en: {
      title: 'RPC client has been disposed',
      why: 'A subscription was requested after disposal.',
      fix: 'Unsubscribe before disposing the client. After rebuilding a worker, get a new channel from the new client. Channels captured before teardown still refer to the old connection.',
    },
    before:
      "const channel = client.getChannel('layout')\nclient.dispose()\nconst subscription = channel\n  .subscribe('changes')\n  .subscribe(onChange)\nsubscription.unsubscribe()",
    after:
      "client.dispose()\nconst channel = activeClient.getChannel('layout')\nconst subscription = channel.subscribe('changes').subscribe(onChange)\nsubscription.unsubscribe()",
  },
  U11704: {
    api: 'ChannelServer.registerChannel',
    zh: {
      title: 'RPC 通道不存在',
      why: 'RPC 服务端找不到指定的通道。',
      fix: '检查两端使用的通道名称。服务端注册完成后，客户端才能通过该通道调用方法。',
    },
    en: {
      title: 'Unknown RPC channel',
      why: 'The server cannot find the requested channel.',
      fix: 'Register the channel before use and match the client name exactly.',
    },
    before: "server.registerChannel('layout', channel)\nawait client.getChannel('Layout').call('read')",
    after: "server.registerChannel('layout', channel)\nawait client.getChannel('layout').call('read')",
  },
  U11705: {
    api: 'UniverRPCMainThreadPlugin',
    zh: {
      title: '缺少 RPC Worker 地址',
      why: '主线程启动 RPC 时缺少 Worker 脚本地址。',
      fix: '在主线程插件配置中设置 workerURL，指向构建后的 Worker 脚本。',
    },
    en: {
      title: 'RPC worker URL is missing',
      why: 'The main thread has no script URL to start the worker.',
      fix: 'Set workerURL to the built worker asset.',
    },
    before: 'univer.registerPlugin(UniverRPCMainThreadPlugin, {})',
    after: "univer.registerPlugin(UniverRPCMainThreadPlugin, {\n  workerURL: '/assets/worker.js',\n})",
  },
  U11801: {
    api: 'UniverRPCNodeMainPlugin',
    zh: {
      title: '缺少 Node.js Worker 脚本',
      why: 'Node.js 端启动 RPC 时未指定 Worker 脚本。',
      fix: '给 UniverRPCNodeMainPlugin 配置 workerSrc，检查脚本路径在 Node.js 运行环境中是否可用。',
    },
    en: {
      title: 'Node.js worker source is missing',
      why: 'The Node plugin has no worker script.',
      fix: 'Set workerSrc to a script accessible to the Node process.',
    },
    before: 'univer.registerPlugin(UniverRPCNodeMainPlugin, {})',
    after: "univer.registerPlugin(UniverRPCNodeMainPlugin, {\n  workerSrc: './worker.js',\n})",
  },
  U11901: {
    api: 'responseType',
    zh: {
      title: '不支持该响应类型',
      why: 'Fetch 无法按指定的 responseType 解析响应。',
      fix: '使用 json、text、blob 或 arraybuffer，注意拼写和大小写。',
    },
    en: {
      title: 'Unsupported response type',
      why: 'The fetch adapter cannot decode the requested format.',
      fix: 'Use json, text, blob or arraybuffer in lowercase.',
    },
    before:
      "const request = new HTTPRequest('GET', url, {\n  headers: new HTTPHeaders(), responseType: 'arrayBuffer',\n})\nawait firstValueFrom(http.send(request))",
    after:
      "const request = new HTTPRequest('GET', url, {\n  headers: new HTTPHeaders(), responseType: 'arraybuffer',\n})\nawait firstValueFrom(http.send(request))",
  },
  U12001: {
    api: 'DataValidatorRegistryService.register',
    zh: {
      title: '校验器 ID 重复',
      why: '当前作用范围内已经有同 ID 的数据验证器。',
      fix: '比较各校验器的 id 和 scopes。只要作用范围有交集，相同 ID 就会冲突。如果两个插件提供相同的校验逻辑，只注册其中一个。',
    },
    en: {
      title: 'Duplicate validator ID',
      why: 'Two validators share an ID within the same scope.',
      fix: 'Compare validator IDs and scopes. The same ID conflicts in any shared scope. If two plugins install the same validator, keep one registration.',
    },
    before:
      'for (const sheet of workbook.getSheets()) {\n  validators.register(validator)\n  applyValidation(sheet)\n}',
    after: 'validators.register(validator)\nfor (const sheet of workbook.getSheets()) {\n  applyValidation(sheet)\n}',
  },
  U12201: {
    api: 'FilterModel.setCriteria',
    zh: {
      title: '筛选列超出范围',
      why: '要设置筛选条件的列不在筛选范围内。',
      fix: '列号是工作表中的绝对下标。筛选范围 B:D 的第一列是 B，调用 setCriteria 时传 1。使用相对位置时，先加上范围的 startColumn。',
    },
    en: {
      title: 'Filter column is outside the range',
      why: 'The requested worksheet column lies outside the filter range.',
      fix: "For a B:D filter, use worksheet column 1 for B. Add the range's startColumn to a relative offset before calling setCriteria.",
    },
    before: 'const firstColumn = 0\nfilter.setCriteria(firstColumn, criteria)',
    after: 'const firstColumn = filter.getRange().startColumn\nfilter.setCriteria(firstColumn, criteria)',
  },
  U12202: {
    api: 'FilterModel.getRange',
    zh: {
      title: '筛选范围尚未设置',
      why: '还没有设置筛选范围，就读取了范围或设置了筛选条件。',
      fix: '先为筛选器指定区域，然后再调用 getRange 或 setCriteria。',
    },
    en: {
      title: 'Filter range is missing',
      why: 'The filter was queried or updated before receiving a range.',
      fix: 'Set the filter range before reading it or adding criteria.',
    },
    before: 'filter.getRange()',
    after: 'filter.setRange(range)\nfilter.getRange()',
  },
  U12301: {
    api: 'FTextFinder.getCurrentMatch',
    zh: {
      title: '文本查找尚未完成',
      why: '查找尚未完成，getCurrentMatch 还不能读取当前匹配项。',
      fix: '先执行 await textFinder.ensureCompleteAsync()，再调用 getCurrentMatch()。',
    },
    en: {
      title: 'Text search is still running',
      why: 'The current match was requested too early.',
      fix: 'Wait for ensureCompleteAsync before reading the result.',
    },
    before: 'const search = finder.ensureCompleteAsync()\nconst match = finder.getCurrentMatch()',
    after: 'await finder.ensureCompleteAsync()\nconst match = finder.getCurrentMatch()',
  },
  U12401: {
    api: 'registerFunctions / registerAsyncFunctions',
    zh: {
      title: '禁止远程注册公式函数',
      why: '不能通过 RPC 传递并注册自定义函数的实现。',
      fix: '在计算线程本地加载和注册函数实现。通过 RPC 发送函数源码的方式不受支持。',
    },
    en: {
      title: 'Remote function registration is disabled',
      why: 'A serialized function was sent across a thread boundary.',
      fix: 'Load and register the implementation in the calculation thread. Sending function source across RPC is disabled.',
    },
    checks: {
      zh: [
        '从报错调用栈找到发送序列化函数的代码，检查传给 registerFunctions 或 registerAsyncFunctions 的数组。',
        '确认公式在哪个线程计算。如果是 Worker，把函数实现作为模块引入 Worker 入口，并在那里完成注册。',
        '重建 Worker，在工作表中使用一个包含该函数的公式，确认结果不再是 #NAME?。',
      ],
      en: [
        'Inspect the call to registerFunctions or registerAsyncFunctions and look for serialized functions in the array.',
        'Identify the thread evaluating formulas. For worker calculation, import the implementation in the worker entry and register it there.',
        'Rebuild the worker and evaluate a formula using that function. Check that the name resolves.',
      ],
    },
  },
  U12501: {
    api: 'ExpandSheetTableCommand',
    zh: {
      title: '表格扩展命令尚未注册',
      why: '扩展表格时，插件提供的执行或撤销步骤引用了未注册的命令。',
      outcome: '表格不会扩展到新行。执行 ExpandSheetTableCommand 时，命令返回 false。',
      fix: '先加载提供缺失命令的插件，再执行依赖该扩展的表格操作。',
    },
    en: {
      title: 'Table extension command is missing',
      why: 'A step for expanding the table or undoing the expansion refers to an unregistered command.',
      outcome: 'The table does not expand into the new rows. ExpandSheetTableCommand returns false.',
      fix: 'Load the plugin that registers the missing command before running the table action.',
    },
    checks: {
      zh: [
        '在开发环境中找到报错里缺失的命令 ID，检查 commands.hasCommand(id) 的结果。',
        '查找负责注册该命令的插件，检查它是否随当前预设加载，以及是否在表格扩展之前初始化。',
        '补齐依赖后再次执行原来的表格操作，确认扩展随行列变更一起生效。',
      ],
      en: [
        'In a development build, read the missing command ID from the error and check commands.hasCommand(id).',
        'Find the plugin registering that command. Check the active preset and initialization order.',
        'Retry the row or column change and confirm the extension now runs.',
      ],
    },
  },
  U12601: {
    api: 'ThreadCommentReactionService.set',
    zh: {
      title: '评论表情参数无效',
      why: '设置评论表情时，缺少有效的 emoji 或选中状态。',
      fix: 'emoji 必须是非空字符串。添加表情时 active 传 true，取消时传 false。',
    },
    en: {
      title: 'Invalid comment reaction',
      why: 'The emoji is empty or the selected state is not boolean.',
      fix: 'Supply an emoji and a boolean active flag.',
    },
    before:
      "const reaction = { emoji: '👍', count: 2 }\nawait reactions.set({ ...target, emoji: reaction.emoji, active: reaction.count })",
    after:
      "const reaction = { emoji: '👍', count: 2 }\nawait reactions.set({ ...target, emoji: reaction.emoji, active: true })",
  },
  U12602: {
    api: 'SetCommentReactionCommand',
    zh: {
      title: '缺少目标评论',
      why: '没有指定要添加或取消表情的评论。',
      fix: '提交表情操作时，传入包含目标评论信息的选项对象。',
    },
    en: {
      title: 'Comment target is missing',
      why: 'The command received no options identifying a comment.',
      fix: 'Pass the target comment and reaction in the command options.',
    },
    before: 'await commands.executeCommand(SetCommentReactionCommand.id)',
    after: "await commands.executeCommand(SetCommentReactionCommand.id, {\n  ...target, emoji: '👍', active: true,\n})",
  },
  U12701: {
    api: 'FUniver.addWatermark',
    zh: {
      title: '不支持该水印类型',
      why: 'addWatermark 收到了不支持的水印类型。',
      fix: '文字水印使用 IWatermarkTypeEnum.Text，图片水印使用 IWatermarkTypeEnum.Image。',
    },
    en: {
      title: 'Unsupported watermark type',
      why: 'The watermark is neither a text nor an image watermark.',
      fix: 'Use the Text or Image member of IWatermarkTypeEnum.',
    },
    before: "univerAPI.addWatermark('label', config)",
    after: 'univerAPI.addWatermark(IWatermarkTypeEnum.Text, config)',
  },
  U12901: {
    api: 'ActionRecorderService.registerRecordedCommand',
    zh: {
      title: '不能直接录制 Mutation',
      why: 'registerRecordedCommand 收到了 Mutation。',
      fix: '找到触发变更的上层命令，把 Command 对象传给 registerRecordedCommand。不要改写 Mutation 的 type 来绕过检查。',
    },
    en: {
      title: 'A mutation cannot be recorded as a command',
      why: 'The recorder received a low-level mutation.',
      fix: 'Register the command that initiates the write. Keep the underlying mutation type unchanged.',
    },
    before: 'recorder.registerRecordedCommand(writeMutation)',
    after: 'recorder.registerRecordedCommand(writeCommand)',
  },
  U13301: {
    api: 'SetCrosshairHighlightColorOperation',
    zh: {
      title: '十字高亮颜色配置无效',
      why: '十字高亮使用的主题路径没有对应的颜色和透明度。',
      fix: '为 SetCrosshairHighlightColorOperation 传入有效的主题路径，并在主题中提供字符串 color 和数值 alpha。',
    },
    en: {
      title: 'Invalid crosshair highlight color',
      why: 'The theme path is missing or resolves to an invalid color token.',
      fix: 'Use a token with a string color and numeric alpha.',
    },
    before:
      "const token = { color: '#336699', alpha: '0.5' }\ntheme.setTheme({ ...theme.getCurrentTheme(), crosshair: token })\nresolveCrosshairHighlightColor(theme, 'crosshair')",
    after:
      "const token = { color: '#336699', alpha: 0.5 }\ntheme.setTheme({ ...theme.getCurrentTheme(), crosshair: token })\nresolveCrosshairHighlightColor(theme, 'crosshair')",
  },
  U15901: {
    api: 'DropdownMenu',
    zh: {
      title: '单选菜单项缺少值',
      why: '下拉菜单的单选组中有选项缺少 value。',
      fix: '在每个可选项上显式设置 value，分隔线不需要该值。',
    },
    en: {
      title: 'Radio menu option has no value',
      why: 'A selectable item in a radio group lacks a value.',
      fix: 'Give each option an explicit value.',
    },
    before:
      "<DropdownMenu items={[{\n  type: 'radio', value: 'left', options: [{ label: 'Left' }],\n}]}>\n  <button>Align</button>\n</DropdownMenu>",
    after:
      "<DropdownMenu items={[{\n  type: 'radio', value: 'left',\n  options: [{ label: 'Left', value: 'left' }],\n}]}>\n  <button>Align</button>\n</DropdownMenu>",
  },
  U15902: {
    api: 'ColorPicker / MobileColorPicker',
    zh: {
      title: '颜色值与格式不符',
      why: 'ColorPicker 或 MobileColorPicker 的 value 无法按指定的 format 解析。',
      outcome: '颜色选择器会在控制台输出错误并继续渲染。无效值不会更新调色面板中的颜色。',
      fix: '使用 hex 时传入如 #336699 的颜色，使用 rgba 时传入如 rgba(51, 102, 153, 1) 的颜色。',
    },
    en: {
      title: 'Invalid color picker value',
      why: 'The value does not match the selected color format.',
      outcome:
        'The picker logs the error to the console and continues rendering. The invalid value does not update the color in the custom palette.',
      fix: 'Match the value to the selected format, for example #336699 for hex or rgba(51, 102, 153, 1) for rgba.',
    },
    before: '<ColorPicker format="rgba" value="#336699" />',
    after: '<ColorPicker format="hex" value="#336699" />',
  },
  U16301: {
    api: 'IOleAttachmentIo.upload',
    zh: {
      title: '附件上传结果无效',
      why: '保存 OLE 文件时，上传适配器返回的附件缺少 source、来源类型不对或大小与原文件不符。',
      fix: '让 IOleAttachmentIo.upload 返回非空 source、UUID 类型的 sourceType 和匹配的字节数。',
    },
    en: {
      title: 'Invalid attachment upload result',
      why: 'The returned source, source type or byte count does not match the upload.',
      fix: "Return an attachment with a nonempty source, sourceType set to 'UUID' and size equal to file.size in bytes.",
    },
    before:
      "const upload = async (file: File) => {\n  const { fileId } = await uploadFile(file)\n  return { fileId, sourceType: 'UUID' as const, size: file.size }\n}\nawait prepareOleResource(resource, 'unit', unitId, { ...io, upload })",
    after:
      "const upload = async (file: File) => {\n  const { fileId } = await uploadFile(file)\n  return { source: fileId, sourceType: 'UUID' as const, size: file.size }\n}\nawait prepareOleResource(resource, 'unit', unitId, { ...io, upload })",
  },
  U16401: {
    api: 'convertToOnline',
    zh: {
      title: '在线文档标识或类型无效',
      why: 'OLE 转换回调返回的 unitId 为空，或单元类型不受支持。',
      fix: '返回新建文档的非空 unitId，type 必须匹配源文件。例如 Excel 文件转换后应返回 UNIVER_SHEET。',
    },
    en: {
      title: 'Invalid converted document identity',
      why: 'Conversion returned an empty unit ID or an unsupported document type.',
      fix: "Return the new document's non-empty unitId and the type matching the source file. For an Excel file, use UNIVER_SHEET.",
    },
    before:
      'config.convertToOnline = async request => {\n  const { id } = await importExcel(request)\n  return { id, type: UniverInstanceType.UNIVER_SHEET }\n}\nawait oleUI.convertToOnline(drawing)',
    after:
      'config.convertToOnline = async request => {\n  const { id } = await importExcel(request)\n  return { unitId: id, type: UniverInstanceType.UNIVER_SHEET }\n}\nawait oleUI.convertToOnline(drawing)',
  },
  U16402: {
    api: 'convertToOnline / saveOnlineUnit',
    zh: {
      title: '缺少在线文档转换适配器',
      why: '调用 convertToOnline 创建在线文档时，缺少转换函数或宿主保存接口。',
      fix: '在插件配置中提供文件转换函数 convertToOnline，在宿主适配器中实现 saveOnlineUnit。前者返回新文档的 ID 和类型，后者把这个引用保存到嵌入对象。',
    },
    en: {
      title: 'Online conversion adapter is missing',
      why: 'The host cannot save a converted unit.',
      fix: 'Provide the convertToOnline callback in the plugin options and saveOnlineUnit on the host. The former returns the new unit ID and type. The latter persists that reference on the embedded object.',
    },
    before:
      'config.convertToOnline = convertFile\noleUI.registerHost(UniverInstanceType.UNIVER_SHEET, {\n  ...sheetHost,\n})\nawait oleUI.convertToOnline(drawing)',
    after:
      'config.convertToOnline = convertFile\noleUI.registerHost(UniverInstanceType.UNIVER_SHEET, {\n  ...sheetHost, saveOnlineUnit,\n})\nawait oleUI.convertToOnline(drawing)',
  },
  U50001: {
    api: 'FBaseTable.addField',
    zh: {
      title: '不支持该字段类型',
      why: 'addField 无法识别传入的字段类型。',
      fix: '从 BaseFieldType 中选择类型，避免直接传入界面上的字段名称。',
    },
    en: {
      title: 'Unsupported Base field type',
      why: 'The supplied type does not identify a supported field.',
      fix: 'Choose a member of BaseFieldType. Display labels are not valid field types.',
    },
    before: "table.addField('Price', '数字')",
    after: "table.addField('Price', BaseFieldType.Number)",
  },
  U50002: {
    api: 'FBaseTable.addField',
    zh: {
      title: '公式字段缺少外部引用列表',
      why: '创建公式字段时缺少外部引用列表。',
      fix: '在 options.externalReferences 中列出跨文档引用。公式只使用当前文档的数据时传空数组。',
    },
    en: {
      title: 'Formula references are missing',
      why: 'The formula options omit externalReferences.',
      fix: 'List external references or pass an empty array for local formulas.',
    },
    before:
      "const field = { config: { formula: '=SUM([Price])' } }\ntable.addField('Total', BaseFieldType.Formula, { field })",
    after:
      "const field = { config: { formula: '=SUM([Price])' } }\ntable.addField('Total', BaseFieldType.Formula, {\n  field, externalReferences: [],\n})",
  },
  U50003: {
    api: 'BaseFieldRegistryService.get',
    zh: {
      title: '字段实现尚未注册',
      why: 'Base 找不到指定字段类型的实现。',
      fix: '核对字段类型，并在使用前注册对应的字段实现。仅注册编辑界面无法提供字段逻辑。',
    },
    en: {
      title: 'Field type is not registered',
      why: 'The registry has no implementation for this type.',
      fix: 'Load the field plugin and use its registered type.',
    },
    before: 'fields.get(plugin.type)',
    after: 'fields.register(plugin)\nfields.get(plugin.type)',
  },
  U50004: {
    api: 'FBaseTable.addField',
    zh: {
      title: '关联记录配置不完整',
      why: '创建关联记录字段时，目标表或多选配置缺失。',
      fix: '在 options.field.config 中提供字符串 targetTableId 和布尔值 multiple。',
    },
    en: {
      title: 'Incomplete linked record configuration',
      why: 'A linked record lacks its target table or multiple selection flag.',
      fix: 'Set a string targetTableId and boolean multiple in field.config.',
    },
    before: "table.addField('Orders', BaseFieldType.RecordLink, {\n  field: { config: { targetTableId } },\n})",
    after:
      "table.addField('Orders', BaseFieldType.RecordLink, {\n  field: { config: { targetTableId, multiple: false } },\n})",
  },
  U50005: {
    api: 'FBaseTable.getRange',
    zh: {
      title: '数据表范围越界',
      why: 'FBaseRange 指定的范围越界，或结束位置排在起点之前。',
      fix: '核对目标表的记录数和字段数。行列从 0 开始，结束位置不能小于起始位置。',
    },
    en: {
      title: 'Base range is out of bounds',
      why: 'The range is reversed or exceeds table dimensions.',
      fix: 'Order the endpoints and keep them within existing rows and columns.',
    },
    before: 'const row = records.findIndex(record => record.id === selectedId)\ntable.getRange(row, 0, 1, 1)',
    after:
      'const row = records.findIndex(record => record.id === selectedId)\nif (row >= 0) table.getRange(row, 0, 1, 1)',
  },
  U50006: {
    api: 'FBaseTableRange.setValues',
    zh: {
      title: '数据超出写入区域',
      why: 'setValues 提供的数据超出了目标区域。',
      fix: '检查二维数组的行列数。例如一行有三个值，就要从起始列开始预留至少三列。',
    },
    en: {
      title: 'Values exceed the Base range',
      why: 'The supplied matrix is larger than the target range.',
      fix: 'Check the matrix dimensions. For one row with three values, select at least three columns starting at the target cell.',
    },
    before: "const sales = [['Coffee', 12, 36]]\ntable.getRange(0, 0, 1, 2).setValues(sales)",
    after: "const sales = [['Coffee', 12, 36]]\ntable.getRange(0, 0, 1, sales[0].length).setValues(sales)",
  },
  U50007: {
    api: 'BaseViewRegistryService.get',
    zh: {
      title: '视图实现尚未注册',
      why: 'Base 找不到指定视图类型的实现。',
      fix: '检查视图类型标识，在创建该视图前注册对应实现。',
    },
    en: {
      title: 'Base view type is not registered',
      why: 'The view registry cannot resolve this type.',
      fix: 'Load the view implementation before creating the view.',
    },
    before: 'views.get(plugin.type)',
    after: 'views.register(plugin)\nviews.get(plugin.type)',
  },
  U50101: {
    api: 'FCollaboration.flush',
    zh: {
      title: '文档未加入协同会话',
      why: '传给 flush 的单元没有加入协同会话。',
      outcome:
        'flush 返回的 Promise 会被拒绝，本次不会发起同步。请在 try 块中使用 await，或在返回的 Promise 上调用 .catch()。',
      fix: '确认 unitId 指向正在协同的文档，等协同会话建立后再调用 flush。',
    },
    en: {
      title: 'Unit is outside the collaboration session',
      why: 'The target has no active collaboration session.',
      outcome:
        'flush returns a rejected promise without starting a sync. Await it inside a try block or attach a .catch() handler.',
      fix: 'Wait for the specified unit to join before flushing.',
    },
    before: 'await collaboration.flush(localWorkbook.getId())',
    after: 'await collaboration.flush(sharedWorkbook.getId())',
  },
  U50102: {
    api: 'FCollaboration.flush',
    zh: {
      title: '无法确定要同步的文档',
      why: 'flush 没有收到目标单元 ID，当前也没有聚焦的文档。',
      outcome:
        'flush 返回的 Promise 会被拒绝，本次不会发起同步。请在 try 块中使用 await，或在返回的 Promise 上调用 .catch()。',
      fix: '显式传入目标 unitId，或先聚焦要同步的文档。',
    },
    en: {
      title: 'Missing collaboration flush target',
      why: 'No unit is focused and no ID was specified.',
      outcome:
        'flush returns a rejected promise without starting a sync. Await it inside a try block or attach a .catch() handler.',
      fix: 'Pass the intended unit ID explicitly.',
    },
    before: 'await collaboration.flush()',
    after: 'await collaboration.flush(unitId)',
  },
  U50103: {
    api: 'normalizeCollaborationSessionIdentity',
    zh: {
      title: '协同连接地址无效',
      why: '会话配置中 target.endpoint 是空字符串或只包含空白字符。',
      fix: '填写有效的连接地址。无需指定地址时，省略这个可选字段。',
    },
    en: {
      title: 'Invalid collaboration endpoint',
      why: 'The session target specifies an empty or whitespace-only endpoint.',
      fix: 'Set a valid endpoint or omit the field to use the default.',
    },
    before:
      'const endpoint = settings.server.trim()\nconst target = { unitId, endpoint }\nnormalizeCollaborationSessionIdentity(unitId, unitType, { target })',
    after:
      'const endpoint = settings.server.trim()\nconst target = endpoint ? { unitId, endpoint } : { unitId }\nnormalizeCollaborationSessionIdentity(unitId, unitType, { target })',
  },
  U50104: {
    api: 'AuthServerService',
    zh: {
      title: 'Node.js 协同请求缺少有效认证',
      why: 'Node.js 端的协同请求收到了 HTTP 401。',
      fix: '在没有 window 的环境下，客户端无法跳转到登录页。由宿主完成认证后再发起请求。',
    },
    en: {
      title: 'Node collaboration request is unauthorized',
      why: 'The server returned HTTP 401 to a Node request.',
      fix: 'Without window the client cannot redirect to a sign-in page. Authenticate in the host before retrying.',
    },
    checks: {
      zh: [
        '确认返回 401 的是协同服务请求，并检查 Node.js 进程加载的认证配置。',
        '检查请求发出前是否携带了服务端要求的认证信息，确认凭据未过期。',
        '刷新凭据后重试同一请求。记录状态码即可，不要打印密钥或请求头。',
      ],
      en: [
        'Identify which collaboration request returned 401 and check the authentication settings loaded by Node.js.',
        'Verify that the request carries the credentials expected by the server and that they are still valid.',
        'Renew the credentials and retry the request. Log the status code only, never secrets or headers.',
      ],
    },
  },
  U50105: {
    api: 'ISocketService',
    zh: {
      title: '缺少 WebSocket 创建服务',
      why: '创建协同连接时，注入的 ISocketService 没有返回可用实例。常见原因是宿主替换了默认的 WebSocket 实现，工厂却返回了空值。',
      fix: '检查宿主对 ISocketService 的注册和替换，确保创建连接前可以取得该服务。',
    },
    en: {
      title: 'Socket factory is unavailable',
      why: 'An ISocketService binding returned an empty value during connection setup. Check any factory that replaces the default WebSocket service.',
      fix: 'Register the socket service before opening a connection.',
    },
    checks: {
      zh: [
        '检查创建协同连接所用的 Injector 是否能解析 ISocketService。',
        '若覆盖了默认网络服务，确认工厂返回的对象提供 createSocket(url)。',
        '在注册服务的同一实例上启动协同连接。',
      ],
      en: [
        'Check that the injector used by the collaboration client resolves ISocketService.',
        'If you replaced the network service, check that the factory returns an object with createSocket(url).',
        'Start collaboration on the instance where the service is registered.',
      ],
    },
  },
  U50106: {
    api: 'UniverCollaborationClientPlugin',
    zh: {
      title: '协同客户端缺少连接服务',
      why: '初始化协同客户端插件时缺少 socketService。',
      fix: 'Node.js 中传入 NodeCollaborationSocketService。浏览器中传入 BrowserCollaborationSocketService。',
    },
    en: {
      title: 'Collaboration socket service is missing',
      why: 'Plugin options omit the socket service implementation.',
      fix: 'Use NodeCollaborationSocketService in Node.js and BrowserCollaborationSocketService in the browser.',
    },
    before:
      'const univer = new Univer({ override: [[IAuthzIoService, null], [IUndoRedoService, null]] })\nuniver.registerPlugin(UniverCollaborationClientPlugin, {})',
    after:
      'const univer = new Univer({ override: [[IAuthzIoService, null], [IUndoRedoService, null]] })\nuniver.registerPlugin(UniverCollaborationClientPlugin, {\n  socketService: NodeCollaborationSocketService,\n})',
  },
  U50107: {
    api: 'IUndoRedoService',
    zh: {
      title: '协同启动前已注册撤销服务',
      why: '协同插件启动时，已有其他服务注册为 IUndoRedoService。',
      outcome: '协同插件会继续注册自己的撤销重做服务。之后获取 IUndoRedoService 时，可能会因存在多个实现而抛出异常。',
      fix: '创建 Univer 时，把 IUndoRedoService 的默认注册设为 null，由协同插件提供撤销重做服务。',
    },
    en: {
      title: 'Undo service already registered before collaboration starts',
      why: 'An IUndoRedoService implementation is already registered when the collaboration plugin starts.',
      outcome:
        'The plugin continues registering its own undo service. A later request for IUndoRedoService can throw because multiple implementations are registered.',
      fix: 'Set the default IUndoRedoService registration to null when creating Univer. Let the collaboration plugin provide the undo service.',
    },
    before:
      'const univer = new Univer({ override: [[IAuthzIoService, null]] })\nuniver.registerPlugin(UniverCollaborationClientPlugin, options)',
    after:
      'const univer = new Univer({\n  override: [[IAuthzIoService, null], [IUndoRedoService, null]],\n})\nuniver.registerPlugin(UniverCollaborationClientPlugin, options)',
  },
  U50201: {
    api: 'ChartBuilder.mergePending',
    zh: {
      title: '构建器的图表类型已经确定',
      why: '创建构建器后，不能再通过更新配置指定图表类型。',
      fix: '从后续配置中移除 type。需要切换类型时，为新类型创建构建器。',
    },
    en: {
      title: 'Chart type is already fixed',
      why: 'An update attempts to set the builder type again.',
      fix: 'Omit type from updates or create another builder to change types.',
    },
    before: 'builder.mergePending({ ...patch, type: nextType })',
    after: 'builder.mergePending(patch)',
  },
  U50202: {
    api: 'getChartBuilderConstructor',
    zh: {
      title: '图表构建器尚未注册',
      why: '当前图表类型还没有注册构建器。',
      fix: '核对图表类型，并在创建图表前加载提供该构建器的插件。',
    },
    en: {
      title: 'Chart builder is not registered',
      why: 'The selected chart type has no builder.',
      fix: 'Load the chart type plugin before creating the builder.',
    },
    before: 'const Builder = getChartBuilderConstructor(type)',
    after: 'registerChartBuilder(type, BuilderClass)\nconst Builder = getChartBuilderConstructor(type)',
  },
  U50203: {
    api: 'FChart.toBuilder',
    zh: {
      title: '图表配置快照无法读取实时数据',
      why: '从现有图表创建的构建器只持有配置快照。调用其内部适配器的 resolveData() 时，没有可供读取的实时数据。',
      fix: '从原图表取得数据源配置。构建器只负责生成新的图表配置，不能解析实时数据。',
    },
    en: {
      title: 'Chart snapshot cannot resolve live data',
      why: 'The builder holds a snapshot of an existing chart. Its adapter has no live data to return from resolveData().',
      fix: 'Read the source configuration from the original chart. The builder creates chart settings and cannot resolve live data.',
    },
    checks: {
      zh: [
        '检查调用栈是否从 chart.toBuilder(type) 创建的构建器进入 resolveData()。',
        '读取已有数据源配置时用 chart.getInfo().dataSource。',
        '若需要最新的单元格值，按数据源引用从工作表读取。',
      ],
      en: [
        'Check whether resolveData() is running on a builder created by chart.toBuilder(type).',
        'Read the configured source from chart.getInfo().dataSource.',
        'For current cell values, read the referenced range from the worksheet.',
      ],
    },
  },
  U50204: {
    api: 'FChart.toBuilder',
    zh: {
      title: '图表配置快照无法直接提交更新',
      why: '从已有图表复制出来的构建器没有写回目标。直接调用内部适配器的 commit() 会失败。',
      fix: '用构建器生成新配置，再通过原图表的 update 方法提交。',
    },
    en: {
      title: 'Chart snapshot cannot commit changes',
      why: 'A builder copied from an existing chart has no write target. Its internal adapter cannot commit changes.',
      fix: 'Build the new settings and pass them to update on the original chart.',
    },
    checks: {
      zh: [
        '找到从 chart.toBuilder(type) 获取的构建器。',
        "调用 builder.setSubtitle('Q2').build() 得到更新后的配置。",
        '把配置传给 await chart.update(info)，不要对内部适配器调用 commit()。',
      ],
      en: [
        'Locate the builder created by chart.toBuilder(type).',
        "Use builder.setSubtitle('Q2').build() to produce the new configuration.",
        'Pass the result to await chart.update(info) instead of calling commit() on the internal adapter.',
      ],
    },
  },
  U50205: {
    api: 'FChartBuilderBase.build',
    zh: {
      title: '图表缺少数据源',
      why: '这类图表需要数据源，调用 build() 时尚未设置。',
      fix: '先调用 setSource(...) 指定数据源，再构建图表。',
    },
    en: {
      title: 'Chart source is missing',
      why: 'The selected chart type requires data.',
      fix: 'Set the source before building the chart.',
    },
    before: 'const info = builder.build()',
    after: "const info = builder.setSource([\n  ['Month', 'Sales'], ['Jan', 120],\n]).build()",
  },
  U50206: {
    api: 'UniverChart.getModel',
    zh: {
      title: '图表实例已释放',
      why: '图表对象已经释放，无法再读取模型或操作图表。',
      fix: '清理仍引用旧图表的回调。需要继续操作时，重新取得有效的图表对象。',
    },
    en: {
      title: 'Chart has been disposed',
      why: 'An operation still references a disposed chart.',
      fix: 'Cancel pending callbacks or retrieve the current chart.',
    },
    before: 'chart.dispose()\nconst model = chart.getModel()\nsaveSettings(model)',
    after: 'const model = chart.getModel()\nsaveSettings(model)\nchart.dispose()',
  },
  U50207: {
    api: 'ChartDataSourceRuntimeService.registerProvider',
    zh: {
      title: '图表数据提供器重复注册',
      why: '这种图表数据源已经注册过提供器。',
      fix: '检查提供器的 kind。每种数据源只注册一个实现。',
    },
    en: {
      title: 'Duplicate chart data provider',
      why: 'A provider already handles this data source type.',
      fix: 'Keep one provider per type.',
    },
    before: 'for (const chart of charts) {\n  runtime.registerProvider(provider)\n  bindData(chart)\n}',
    after: 'runtime.registerProvider(provider)\nfor (const chart of charts) {\n  bindData(chart)\n}',
  },
  U50208: {
    api: 'EChartRenderModel.registerExtension',
    zh: {
      title: '图表渲染扩展名称重复',
      why: '已经有图表渲染扩展使用相同的名称。',
      fix: '检查扩展的 name。移除重复注册，或为不同扩展设置不同名称。',
    },
    en: {
      title: 'Duplicate chart render extension',
      why: 'Two extensions have the same name.',
      fix: 'Remove the duplicate or give each extension a unique name.',
    },
    before: 'for (const series of chartSeries) {\n  model.registerExtension(labels)\n  addSeries(series)\n}',
    after: 'model.registerExtension(labels)\nfor (const series of chartSeries) {\n  addSeries(series)\n}',
  },
  U50209: {
    api: 'ThreeDChartRenderEngine',
    zh: {
      title: '3D 图表容器已占用',
      why: '3D 图表要挂载的元素包含子节点，或已经绑定了图表实例。',
      fix: '传入一个新的空元素。复用旧容器前先释放原图表，确认容器已清空。',
    },
    en: {
      title: '3D chart container is in use',
      why: 'The element already contains children or hosts another chart.',
      fix: 'Use an empty element dedicated to this chart.',
    },
    before:
      "const host = document.createElement('div')\nhost.textContent = 'Loading…'\nnew ThreeDChartRenderEngine(host, options)",
    after: "const host = document.createElement('div')\nnew ThreeDChartRenderEngine(host, options)",
  },
  U50210: {
    api: 'DomChartInstance.bind',
    zh: {
      title: '图表与宿主渲染模式不匹配',
      why: '图表实例与传入的宿主使用了不同的渲染模式。',
      fix: 'DomChartInstance 需要 mode 为 ChartRenderMode.Dom 的宿主。导出图片时，使用 ImageChartInstance 和对应的图片宿主。',
    },
    en: {
      title: 'Chart host render mode mismatch',
      why: 'The instance and host use different render modes.',
      fix: 'Pass a host with mode ChartRenderMode.Dom to DomChartInstance. For images, use ImageChartInstance and a matching image host.',
    },
    before: 'const chart = new DomChartInstance(model)\nchart.bind(imageHost)',
    after: 'const chart = new DomChartInstance(model)\nchart.bind(domHost)',
  },
  U50211: {
    api: 'UniverChart.exportImage',
    zh: {
      title: '图表导出尺寸不完整',
      why: '导出图表时只指定了宽度或高度。',
      fix: '调用 exportImage 时同时传入 width 和 height，或同时省略以使用原尺寸。',
    },
    en: {
      title: 'Incomplete chart export size',
      why: 'Only one export dimension was provided.',
      fix: 'Supply both width and height or omit both.',
    },
    before: 'await chart.exportImage({ width: 800 })',
    after: 'await chart.exportImage({ width: 800, height: 600 })',
  },
  U50212: {
    api: 'UniverChart.exportImage',
    zh: {
      title: '图表导出尺寸无效',
      why: '图表导出的宽高必须是有限正数。从隐藏的预览容器读取 clientWidth 时，宽度可能为 0。',
      fix: '宽度和高度都必须是大于 0 的有限数。例如导出 800 × 600 的图片时，分别传 800 和 600。',
    },
    en: {
      title: 'Invalid chart export dimensions',
      why: 'Image dimensions must be positive and finite. A hidden preview container can report a clientWidth of zero.',
      fix: 'Use positive finite numbers for both dimensions.',
    },
    before: 'const width = container.clientWidth\nawait chart.exportImage({ width, height: 600 })',
    after: 'const width = container.clientWidth\nawait chart.exportImage({ width: width || 800, height: 600 })',
  },
  U50213: {
    api: 'UniverChart.exportImage',
    zh: {
      title: '图表导出像素比无效',
      why: '导出图表时指定的像素比无效。',
      fix: 'pixelRatio 必须是大于 0 的有限数。按原比例导出可传 1，按两倍分辨率导出可传 2。',
    },
    en: {
      title: 'Invalid export pixel ratio',
      why: 'The pixel ratio is non-positive or non-finite.',
      fix: 'Supply a finite pixelRatio greater than zero. Use 1 for the original resolution or 2 for double resolution.',
    },
    before: 'const scale = Math.floor(previewWidth / chartWidth)\nawait chart.exportImage({ pixelRatio: scale })',
    after:
      'const scale = Math.floor(previewWidth / chartWidth)\nawait chart.exportImage({ pixelRatio: Math.max(1, scale) })',
  },
  U50214: {
    api: 'EChartRenderEngine.renderAsImage',
    zh: {
      title: '缺少离屏渲染宿主',
      why: '调用 renderAsImage 时没有提供离屏渲染宿主。',
      fix: '在选项的 host 字段中传入可用于离屏渲染的宿主。',
    },
    en: {
      title: 'Offscreen render host is missing',
      why: 'Image rendering requires an offscreen host.',
      fix: 'Supply an offscreen host in the rendering options.',
    },
    before: 'await engine.renderAsImage(spec, {\n  width: 800, height: 600,\n})',
    after: "await engine.renderAsImage(spec, {\n  width: 800, height: 600,\n  host: document.createElement('div'),\n})",
  },
  U50215: {
    api: 'ChartDataSourceRuntimeService.registerProvider',
    zh: {
      title: '数据源服务释放后无法注册',
      why: '页面关闭时已经释放了图表数据源服务，异步加载的提供器随后才尝试注册。',
      fix: '检查延迟执行的注册回调，确保 registerProvider 在服务释放前完成。',
    },
    en: {
      title: 'Cannot register on a disposed chart runtime',
      why: 'The page disposed its chart data service while a provider was still loading. Registration ran after disposal.',
      fix: 'Register providers on the active runtime during initialization.',
    },
    before:
      'const loading = loadProvider().then(provider => runtime.registerProvider(provider))\nruntime.dispose()\nawait loading',
    after:
      'const loading = loadProvider().then(provider => runtime.registerProvider(provider))\nconst registration = await loading\nregistration.dispose()\nruntime.dispose()',
  },
  U50216: {
    api: 'ChartDataSourceHandle.refresh',
    zh: {
      title: '数据源句柄已释放',
      why: '保存筛选条件后需要刷新图表。如果在保存完成前释放数据源句柄，回调就会对已释放的句柄调用 refresh。',
      outcome:
        'refresh 返回的 Promise 会被拒绝，本次不会刷新数据。请在 try 块中使用 await，或在返回的 Promise 上调用 .catch()。',
      fix: '停止针对旧句柄的刷新任务，重新获取有效句柄后再调用 refresh。',
    },
    en: {
      title: 'Chart data handle has been disposed',
      why: 'The chart refresh runs after the filter settings are saved. Disposing the data handle while the save is pending leaves the callback with a released handle.',
      outcome:
        'refresh returns a rejected promise without refreshing the data. Await it inside a try block or attach a .catch() handler.',
      fix: 'Cancel its refresh task or acquire an active handle.',
    },
    before: 'const refresh = saveFilters().then(() => handle.refresh())\nhandle.dispose()\nawait refresh',
    after: 'const refresh = saveFilters().then(() => handle.refresh())\nawait refresh\nhandle.dispose()',
  },
  U50217: {
    api: 'ChartDataSourceHandle.refresh',
    zh: {
      title: '销毁图表数据源服务时又请求刷新',
      why: '图表数据源服务正在销毁。此时监听器的清理回调又请求刷新，服务已经停止接受新请求，但句柄还没有完全释放。',
      outcome:
        'refresh 返回的 Promise 会被拒绝，本次不会刷新数据。请在 try 块中使用 await，或在返回的 Promise 上调用 .catch()。',
      fix: '在销毁数据源服务之前取消刷新任务。监听器的 dispose 回调只负责解绑，不要再调用 handle.refresh()。',
    },
    en: {
      title: 'Refresh requested during chart data source shutdown',
      why: 'A watcher requested a refresh during runtime disposal. The runtime had already stopped accepting requests while its handle was still open.',
      outcome:
        'refresh returns a rejected promise without refreshing the data. Await it inside a try block or attach a .catch() handler.',
      fix: "Cancel refresh work before disposing of the runtime. Unsubscribe in the watcher's dispose callback without calling handle.refresh().",
    },
    checks: {
      zh: [
        '检查数据源提供器的 watch 方法返回的清理函数，以及它触发的订阅回调。',
        '在清理回调中取消定时器和订阅，避免再次刷新。',
        '服务已经销毁后，再调用旧句柄的 refresh() 会触发 U50216。',
      ],
      en: [
        "Inspect the cleanup function returned by the provider's watch method and the callbacks it invokes.",
        'Cancel timers and subscriptions during cleanup without requesting another refresh.',
        'After disposal finishes, refreshing the old handle produces U50216.',
      ],
    },
  },
  U50218: {
    api: 'UniverChart.exportImage',
    zh: {
      title: '图表渲染成功后才能导出',
      why: '图表尚未成功渲染，无法导出图片。',
      fix: '先挂载图表并等待渲染成功，再调用 exportImage。若此前渲染失败，先处理该错误。',
    },
    en: {
      title: 'Chart has not rendered successfully',
      why: 'There is no completed render to export.',
      fix: 'Wait for the mounted chart to render or resolve the prior render failure.',
    },
    before: 'await chart.exportImage()',
    after: 'chart.mount(container)\nawait chart.render()\nawait chart.exportImage()',
  },
  U50301: {
    api: 'BaseDashboardUIExtensionRegistryService.register',
    zh: {
      title: '仪表盘扩展重复注册',
      why: 'Base 仪表盘已经注册过界面扩展。',
      fix: '检查仪表盘插件的初始化逻辑，同一扩展只注册一次。',
    },
    en: {
      title: 'Duplicate dashboard extension',
      why: 'The dashboard already has this extension.',
      fix: 'Register each extension once during initialization.',
    },
    before: 'for (const dashboard of dashboards) {\n  registry.register(extension)\n  renderDashboard(dashboard)\n}',
    after: 'registry.register(extension)\nfor (const dashboard of dashboards) {\n  renderDashboard(dashboard)\n}',
  },
  U50302: {
    api: 'BaseFieldUIRegistryService.get',
    zh: {
      title: '字段界面组件尚未注册',
      why: 'Base 找不到该字段类型对应的界面组件。',
      fix: '加载该字段的 UI 插件，确保它注册的类型与字段模型一致。',
    },
    en: {
      title: 'Field UI is missing',
      why: 'No UI component handles this field type.',
      fix: 'Load the field UI plugin for the registered field type.',
    },
    before: 'fields.get(plugin.type)',
    after: 'fields.register(plugin)\nfields.get(plugin.type)',
  },
  U50303: {
    api: 'FBaseUI.searchPeople',
    zh: {
      title: '人员搜索分页参数无效',
      why: 'searchPeople 收到了无效的分页参数。',
      fix: 'offset 必须是非负安全整数，limit 必须是正的安全整数。例如从第一项查 20 人，传 offset 为 0、limit 为 20。',
    },
    en: {
      title: 'Invalid directory pagination',
      why: 'The offset or limit is outside the accepted integer range.',
      fix: 'Use a non-negative offset and positive limit within the safe integer range.',
    },
    before:
      "const pageIndex = 0\nconst limit = 20\nawait base.searchPeople({\n  kind: 'person', query: 'Lee', limit,\n  offset: (pageIndex - 1) * limit,\n})",
    after:
      "const pageIndex = 0\nconst limit = 20\nawait base.searchPeople({\n  kind: 'person', query: 'Lee', limit,\n  offset: pageIndex * limit,\n})",
  },
  U50304: {
    api: 'peopleProvider.searchPeople',
    zh: {
      title: '人员搜索结果格式无效',
      why: '人员搜索回调返回的数据不符合约定。例如，目录服务用字符串游标标识下一页，直接把游标赋给 more 就会触发此错误。',
      fix: '返回布尔值 more 和数组 options。每一项都需要非空字符串 id 和字符串 name，提供 avatar 时也要用字符串。',
    },
    en: {
      title: 'Invalid directory search result',
      why: 'The directory response does not match the people search contract. For example, a pagination cursor is a string, but more must be a boolean.',
      fix: 'Return a boolean more and an options array. Each entry needs a nonempty string id and a string name. If present, avatar must be a string.',
    },
    before:
      'const provider = createScopedBasePeopleProvider({\n  searchPeople: async query => {\n    const { users, nextCursor } = await searchDirectory(query)\n    return { options: users, more: nextCursor }\n  },\n})\nawait provider.searchPeople(request)',
    after:
      'const provider = createScopedBasePeopleProvider({\n  searchPeople: async query => {\n    const { users, nextCursor } = await searchDirectory(query)\n    return { options: users, more: Boolean(nextCursor) }\n  },\n})\nawait provider.searchPeople(request)',
  },
  U50305: {
    api: 'BaseViewUIRegistryService.get',
    zh: {
      title: '视图界面组件尚未注册',
      why: 'Base 找不到这个视图类型对应的界面组件。',
      fix: '加载提供该视图的 UI 插件，核对界面注册的类型与视图模型是否一致。',
    },
    en: {
      title: 'Base view UI is missing',
      why: 'No UI component matches the view type.',
      fix: 'Load the corresponding view UI plugin before showing the view.',
    },
    before: 'views.get(plugin.type)',
    after: 'views.register(plugin)\nviews.get(plugin.type)',
  },
  U50501: {
    api: 'FBoard.insertChart',
    zh: {
      title: '白板图表数据为空',
      why: '往白板插入图表时，数据列表为空。',
      fix: '检查 info.dataSource.values。使用引用数据源时，确认引用范围能解析出至少一行。',
    },
    en: {
      title: 'Board chart data is empty',
      why: 'The chart specification has no data rows.',
      fix: 'Check info.dataSource.values. If the source is a reference, verify that its range resolves to at least one row.',
    },
    before:
      "const values = orders.map(order => [order.month, order.total])\nawait board.insertChart({\n  ...info, dataSource: { id: 'sales', values },\n})",
    after:
      "const values = orders.map(order => [order.month, order.total])\nif (values.length > 0) {\n  await board.insertChart({\n    ...info, dataSource: { id: 'sales', values },\n  })\n}",
  },
  U50502: {
    api: 'FBoard.insertChart',
    zh: {
      title: '白板图表尺寸无效',
      why: '白板图表的宽度或高度无效。',
      fix: '检查传给 insertChart 的 info.size。指定 width 或 height 时，请使用大于 0 的值。',
    },
    en: {
      title: 'Invalid board chart dimensions',
      why: 'The requested chart size has an invalid dimension.',
      fix: 'Use a positive width and height when specifying info.size in insertChart.',
    },
    before:
      'const width = panel.clientWidth - 32\nawait board.insertChart({\n  ...info, size: { width, height: 200 },\n})',
    after:
      'const width = panel.clientWidth - 32\nawait board.insertChart({\n  ...info, size: { width: Math.max(240, width), height: 200 },\n})',
  },
  U50701: {
    api: 'FBoard.createPositionCommentAsync',
    zh: {
      title: '白板评论坐标无效',
      why: '白板评论需要有限的 x 和 y 坐标。如果保存的评论把坐标放在 point 字段中，直接传入整条评论会读不到坐标。',
      fix: '传给 createPositionCommentAsync 的 x 和 y 都要是有限数。先检查坐标换算结果。',
    },
    en: {
      title: 'Invalid board comment position',
      why: 'A board comment needs finite x and y coordinates. Passing the entire saved comment leaves both coordinates undefined when they are nested under point.',
      fix: 'Check the coordinate transform and pass finite x and y values.',
    },
    before: 'const position = JSON.parse(savedComment)\nawait board.createPositionCommentAsync(position, content)',
    after: 'const position = JSON.parse(savedComment).point\nawait board.createPositionCommentAsync(position, content)',
  },
  U50801: {
    api: 'useChartEditorTarget',
    zh: {
      title: '缺少图表编辑上下文',
      why: '图表编辑组件无法取得当前的编辑对象。',
      fix: '把需要使用图表编辑上下文的组件放在 ChartEditorProvider 内渲染。',
    },
    en: {
      title: 'Chart editor provider is missing',
      why: 'The editor hook has no target context.',
      fix: 'Render the consumer inside ChartEditorProvider.',
    },
    before:
      'function ChartToolbar() {\n  const { chart } = useChartEditorTarget()\n  return <TitleInput chart={chart} />\n}\n\n<ChartToolbar />',
    after:
      'function ChartToolbar() {\n  const { chart } = useChartEditorTarget()\n  return <TitleInput chart={chart} />\n}\n\n<ChartEditorProvider chart={chart} onCommit={saveChart}>\n  <ChartToolbar />\n</ChartEditorProvider>',
  },
  U50901: {
    api: 'TransformService.registerTransformAlgorithm',
    zh: {
      title: '变更转换算法重复注册',
      why: '同一对变更类型已经注册过转换算法。',
      fix: '检查 registerTransformAlgorithm 的两个类型参数，每种类型组合只注册一个算法。',
    },
    en: {
      title: 'Duplicate transform algorithm',
      why: 'The same pair of change types has two algorithms.',
      fix: 'Keep one algorithm per ordered pair.',
    },
    before:
      'for (const snapshot of snapshots) {\n  service.registerTransformAlgorithm(algorithm)\n  connectDocument(snapshot)\n}',
    after:
      'service.registerTransformAlgorithm(algorithm)\nfor (const snapshot of snapshots) {\n  connectDocument(snapshot)\n}',
  },
  U51001: {
    api: 'FDocument.insertChart / FDocumentChart.update',
    zh: {
      title: '插入后无法更改图表锚点',
      why: '图表已经插入文档，不能再通过构建器修改插入位置。',
      fix: '在插入前通过 setPosition 指定锚点。已经插入的浮动图表可用 setAbsolutePosition(x, y) 调整布局。',
    },
    en: {
      title: 'Document chart anchor is already fixed',
      why: 'An update attempts to move the insertion anchor.',
      fix: 'Set the anchor with setPosition before insertChart. To reposition an existing floating chart, use setAbsolutePosition(x, y).',
    },
    before:
      'const anchor = {\n  kind: univerAPI.Enum.DocsChartInsertAnchorKind.BodyOffset,\n  offset: 0,\n}\nconst chart = await fDocument.insertChart(builder.build())\nconst updated = chart.toBuilder().setPosition(anchor).build()\nawait chart.update(updated)',
    after:
      'const anchor = {\n  kind: univerAPI.Enum.DocsChartInsertAnchorKind.BodyOffset,\n  offset: 0,\n}\nconst info = builder.setPosition(anchor).build()\nawait fDocument.insertChart(info)',
  },
  U51002: {
    api: 'FDocument.insertChart',
    zh: {
      title: '文档图表插入位置无效',
      why: '插入位置必须是非负有限数。模板缺少图表占位符时，indexOf 返回 -1，不能直接用作正文偏移量。',
      fix: '偏移量必须是非负有限数。指定 position 时，x 和 y 都要是有限数。',
    },
    en: {
      title: 'Invalid document chart position',
      why: 'Chart positions must be finite and non-negative. If a template lacks its chart placeholder, indexOf returns -1, which is not a valid body offset.',
      fix: 'Use a finite non-negative offset and finite position coordinates.',
    },
    before:
      "const kind = univerAPI.Enum.DocsChartInsertAnchorKind.BodyOffset\nconst offset = body.dataStream.indexOf('{{chart}}')\nawait fDocument.insertChart(builder.setPosition({ kind, offset }).build())",
    after:
      "const kind = univerAPI.Enum.DocsChartInsertAnchorKind.BodyOffset\nconst offset = body.dataStream.indexOf('{{chart}}')\nif (offset >= 0) {\n  const info = builder.setPosition({ kind, offset }).build()\n  await fDocument.insertChart(info)\n}",
  },
  U51101: {
    api: 'FDocumentColumn.insertParagraph',
    zh: {
      title: '段落插入位置越界',
      why: '要插入段落的位置不在当前分栏内。',
      fix: '索引从 0 开始。如果这一栏有 3 个段落，可以传 0 到 3，传 3 表示追加到末尾。',
    },
    en: {
      title: 'Paragraph insertion index is out of bounds',
      why: 'The index lies outside the current column.',
      fix: 'Use zero through the paragraph count, inclusive.',
    },
    before: "const index = headings.indexOf('Summary')\ncolumn.insertParagraph(index, 'Note')",
    after: "const index = headings.indexOf('Summary')\ncolumn.insertParagraph(index < 0 ? 0 : index, 'Note')",
  },
  U51301: {
    api: 'HistoryRestoreService.restore',
    zh: {
      title: '缺少历史记录适配器',
      why: '当前文档类型没有可用的历史记录适配器。',
      fix: '为目标类型接入历史记录插件。只有历史面板的 UI 插件时，恢复服务仍然找不到适配器。',
    },
    en: {
      title: 'History adapter is missing',
      why: 'No history adapter supports this unit type.',
      fix: 'Load the history plugin for the target type. The history UI plugin alone does not supply a restore adapter.',
    },
    checks: {
      zh: [
        '确认 restore(unitId, type, revision) 的 type 与已打开的文档类型一致。',
        '表格加载 @univerjs-pro/sheets-history 的 UniverSheetsHistoryPlugin，文档加载 @univerjs-pro/docs-history 的 UniverDocsHistoryPlugin。',
        '确认插件和调用 restore 的服务属于同一个 Univer 实例。',
      ],
      en: [
        'Check that type in restore(unitId, type, revision) matches the open unit.',
        'For sheets register UniverSheetsHistoryPlugin from @univerjs-pro/sheets-history. For documents register UniverDocsHistoryPlugin from @univerjs-pro/docs-history.',
        'Confirm that the plugin and the restore service belong to the same Univer instance.',
      ],
    },
  },
  U51302: {
    api: 'univerContainerId',
    zh: {
      title: '找不到历史查看器容器',
      why: '历史查看器找不到用来显示内容的页面元素。',
      fix: '检查容器 ID 是否拼写正确。等对应的 DOM 节点挂载后再打开历史记录。',
    },
    en: {
      title: 'History viewer container is missing',
      why: 'The container ID does not resolve to a mounted element.',
      fix: 'Check the ID and mount the container before creating the viewer.',
    },
    checks: {
      zh: [
        '检查历史插件配置的 univerContainerId。未指定时检查 UI 插件的 container。',
        '如果传入字符串，用 document.getElementById(id) 查找节点。ID 前不要加 #。',
        '在框架的挂载回调中打开历史记录，避免容器已卸载或尚未创建。',
      ],
      en: [
        "Check univerContainerId in the history settings. If omitted, inspect the UI plugin's container.",
        'For a string, verify that document.getElementById(id) finds the element. Omit the leading #.',
        'Open history after the container mounts and before it is removed.',
      ],
    },
  },
  U51303: {
    api: 'HistoryRestoreService.restore',
    zh: {
      title: '恢复版本需要协同客户端',
      why: '恢复历史版本需要协同客户端，当前实例没有提供。',
      fix: '先为实例接入协同客户端，再调用 restore。',
    },
    en: {
      title: 'History restore requires collaboration',
      why: 'The current instance has no collaboration client.',
      fix: 'Enable collaboration on the same instance before restoring a version.',
    },
    checks: {
      zh: [
        '检查创建文档的 Univer 实例是否已注册 UniverCollaborationPlugin 和 UniverCollaborationClientPlugin。',
        '确认客户端的 socketService 与当前环境匹配，再加入该文档的协同会话。',
        '确认目标版本早于当前版本，然后重试 restore。',
      ],
      en: [
        'Check that the instance owning the document registers both UniverCollaborationPlugin and UniverCollaborationClientPlugin.',
        "Select the client's socketService for your environment and join the document session.",
        'Verify that the target revision precedes the current one and retry restore.',
      ],
    },
  },
  U51304: {
    api: 'createUnitComparisonEngine',
    zh: {
      title: '比较引擎找不到与文档类型匹配的适配器',
      why: 'compare 和 prepare 会按 input.type 查找适配器。如果只注册了电子表格适配器，比较两份文档快照时就找不到对应的实现。',
      fix: '先检查 input.type 是否与两份快照的类型一致。比较文档时，从 @univerjs-pro/docs-history 导入 DocsUnitComparisonAdapter，把实例传给 createUnitComparisonEngine。若通过 Univer 实例调用，注册同包的 UniverDocsHistoryPlugin。比较表格时改用 @univerjs-pro/sheets-history 中的 SheetsUnitComparisonAdapter 或 UniverSheetsHistoryPlugin。',
    },
    en: {
      title: 'No comparison adapter matches the document type',
      why: 'Both compare and prepare look up an adapter by input.type. An engine configured only for spreadsheets cannot compare two document snapshots.',
      fix: 'Check that input.type matches both snapshots. For documents, pass a DocsUnitComparisonAdapter from @univerjs-pro/docs-history to the standalone engine. With a Univer instance, register UniverDocsHistoryPlugin instead. For sheets, use SheetsUnitComparisonAdapter or UniverSheetsHistoryPlugin from @univerjs-pro/sheets-history.',
    },
    before:
      'const engine = createUnitComparisonEngine([\n  new SheetsUnitComparisonAdapter(),\n])\nengine.compare({ ...snapshots, type: UniverInstanceType.UNIVER_DOC })',
    after:
      'const engine = createUnitComparisonEngine([\n  new SheetsUnitComparisonAdapter(),\n  new DocsUnitComparisonAdapter(),\n])\nengine.compare({ ...snapshots, type: UniverInstanceType.UNIVER_DOC })',
  },
  U51305: {
    api: 'createUnitComparisonEngine',
    zh: {
      title: '版本比较适配器重复注册',
      why: '同一文档类型配置了多个版本比较适配器。',
      fix: '核对注册表和创建比较引擎时传入的适配器列表，每种类型只保留一个。',
    },
    en: {
      title: 'Duplicate comparison adapter',
      why: 'Two adapters compare the same unit type.',
      fix: 'Check the adapter registry and the list passed to createUnitComparisonEngine. Keep one adapter per document type.',
    },
    before:
      'const adapters = [new DocsUnitComparisonAdapter()]\ncreateUnitComparisonEngine([\n  ...adapters,\n  new DocsUnitComparisonAdapter(),\n])',
    after:
      'const adapters = [new DocsUnitComparisonAdapter()]\ncreateUnitComparisonEngine([\n  ...adapters,\n  new SheetsUnitComparisonAdapter(),\n])',
  },
  U51306: {
    api: 'HistoryUnitAdapterRegistryService.register',
    zh: {
      title: '历史记录适配器重复注册',
      why: '当前文档类型已经注册过历史记录适配器。',
      fix: '检查历史插件的注册顺序。更换适配器前先释放旧注册。',
    },
    en: {
      title: 'Duplicate history adapter',
      why: 'The unit already has a history adapter.',
      fix: 'Keep a single history adapter registration for each type.',
    },
    before: 'for (const unit of documents) {\n  registry.register(adapter)\n  loadHistory(unit)\n}',
    after: 'registry.register(adapter)\nfor (const unit of documents) {\n  loadHistory(unit)\n}',
  },
  U51307: {
    api: 'HistoryGatewayService.fetchChangesets',
    zh: {
      title: '目标版本早于起始版本',
      why: '目标版本早于起始版本。例如，历史列表按时间倒序显示，把第一条选中记录当作起点就会把比较方向弄反。',
      fix: '调用 fetchChangesets 时，确保 targetRevision 大于或等于 baseRevision。',
    },
    en: {
      title: 'Target revision precedes the base',
      why: 'The target revision is older than the base. A history list sorted newest first can put the two selected revisions in reverse order.',
      fix: 'Set targetRevision to at least baseRevision.',
    },
    before:
      'const [newest, oldest] = selectedRevisions\nawait gateway.fetchChangesets(unitId, {\n  ...comparison, baseRevision: newest, targetRevision: oldest,\n})',
    after:
      'const [newest, oldest] = selectedRevisions\nawait gateway.fetchChangesets(unitId, {\n  ...comparison, baseRevision: oldest, targetRevision: newest,\n})',
  },
  U51401: {
    api: 'HistoryRenderAdapterRegistryService.register',
    zh: {
      title: '历史视图渲染适配器重复注册',
      why: '当前文档类型已经注册过历史视图的渲染适配器。',
      fix: '检查历史界面的初始化逻辑，每种文档类型只注册一个渲染适配器。',
    },
    en: {
      title: 'Duplicate history render adapter',
      why: 'The same unit type has multiple rendering adapters.',
      fix: 'Register the history renderer once per unit type.',
    },
    before: 'for (const revision of revisions) {\n  registry.register(renderer)\n  renderPreview(revision)\n}',
    after: 'registry.register(renderer)\nfor (const revision of revisions) {\n  renderPreview(revision)\n}',
  },
  U51402: {
    api: 'HistoryActionSummaryService.register',
    zh: {
      title: '历史操作摘要处理器重复注册',
      why: '当前文档类型已经有生成历史操作摘要的处理器。',
      fix: '检查同一个 UniverInstanceType 是否重复注册了摘要解析器。',
    },
    en: {
      title: 'Duplicate history summary handler',
      why: 'The instance already has a summary handler for this unit type.',
      fix: 'Check repeated plugin initialization and register one handler per type.',
    },
    before: 'for (const revision of revisions) {\n  service.register(type, resolver)\n  summarize(revision)\n}',
    after: 'service.register(type, resolver)\nfor (const revision of revisions) {\n  summarize(revision)\n}',
  },
  U51403: {
    api: 'HistoryUIService.open',
    zh: {
      title: '缺少历史视图渲染适配器',
      why: '打开历史面板时找不到能显示这类文档的渲染适配器。',
      fix: '加载对应文档类型的历史界面插件，再打开历史面板。',
    },
    en: {
      title: 'History render adapter is missing',
      why: 'No renderer can display this unit in the history panel.',
      fix: 'Load the history UI plugin for the document type before opening the panel.',
    },
    checks: {
      zh: [
        '检查 open 收到的 descriptor.type。',
        '若为表格，加载 @univerjs-pro/sheets-history-ui 的 UniverSheetsHistoryUIPlugin。',
        '若为文档，加载 @univerjs-pro/docs-history-ui 的 UniverDocsHistoryUIPlugin。确认插件启动后再打开面板。',
      ],
      en: [
        'Inspect descriptor.type in the call to open.',
        'For sheets, load UniverSheetsHistoryUIPlugin from @univerjs-pro/sheets-history-ui.',
        'For documents, load UniverDocsHistoryUIPlugin from @univerjs-pro/docs-history-ui. Open the panel after plugin startup.',
      ],
    },
  },
  U51404: {
    api: 'UniverEditHistoryUIPlugin',
    zh: {
      title: '历史查看器控制器不可用',
      why: '插件执行 onRendered 时，尚未取得 HistoryViewerController。',
      outcome: 'onRendered 提前返回，本次不会自动打开历史面板。',
      fix: '检查 onStarting 是否因依赖缺失而中断，确保插件在渲染前完成初始化。',
    },
    en: {
      title: 'History viewer controller is unavailable',
      why: 'The plugin reached onRendered without a HistoryViewerController.',
      outcome: 'onRendered returns early and skips opening the history panel for this render.',
      fix: 'Check whether a missing dependency interrupted onStarting. Make sure the plugin finishes initialization before rendering.',
    },
    checks: {
      zh: [
        '先检查启动日志中 HistoryViewerController 的依赖解析或初始化异常。',
        '确认同一插件实例完整执行了 onStarting，随后才执行 onRendered。',
        '由 Univer 驱动插件生命周期，移除手动调用 onRendered 的代码。',
      ],
      en: [
        'Look for errors while resolving or initializing HistoryViewerController at startup.',
        'Verify that onStarting completed on the same plugin instance before onRendered ran.',
        'Let Univer drive the lifecycle and remove manual onRendered calls.',
      ],
    },
  },
  U51501: {
    api: 'EmbedHostAdapterRegistryService.register',
    zh: {
      title: '嵌入宿主适配器重复注册',
      why: '这个宿主类型和嵌入入口已经有适配器。',
      fix: '检查 hostType 与 entry 的组合，避免重复安装相同的宿主适配器。',
    },
    en: {
      title: 'Duplicate embed host adapter',
      why: 'The host type and entry already have an adapter.',
      fix: 'Register one adapter for each host and entry pair.',
    },
    before: 'for (const sheet of workbook.getSheets()) {\n  registry.register(adapter)\n  loadEmbeds(sheet)\n}',
    after: 'registry.register(adapter)\nfor (const sheet of workbook.getSheets()) {\n  loadEmbeds(sheet)\n}',
  },
  U51502: {
    api: 'EmbedHostAdapterRegistryService.createAnchor',
    zh: {
      title: '宿主不支持创建嵌入锚点',
      why: '当前宿主的嵌入适配器没有实现创建锚点的功能。',
      fix: '为这个宿主和入口实现 createAnchor，或使用支持创建锚点的适配器。',
    },
    en: {
      title: 'Host cannot create an embed anchor',
      why: 'The host adapter lacks anchor creation support.',
      fix: 'Implement createAnchor or choose a host that supports the requested entry.',
    },
    checks: {
      zh: [
        '用 registry.get(params.hostType, params.entry) 找到本次选中的适配器。',
        '检查该实现是否只支持读取已有锚点。',
        '需要新建锚点时，在该实现上提供 createAnchor(params)，或切换到支持创建的入口。',
      ],
      en: [
        'Find the selected adapter with registry.get(params.hostType, params.entry).',
        'Check whether it only reads existing anchors.',
        'To create anchors, implement createAnchor(params) on this adapter or choose an entry that supports creation.',
      ],
    },
  },
  U51503: {
    api: 'EmbedHostAdapterRegistryService.restoreAnchor',
    zh: {
      title: '宿主不支持恢复嵌入锚点',
      why: '当前宿主的嵌入适配器无法恢复已有锚点。',
      fix: '在对应适配器上实现 restoreAnchor，并保留保存时使用的锚点格式。',
    },
    en: {
      title: 'Host cannot restore an embed anchor',
      why: 'The selected adapter cannot restore a saved position.',
      fix: 'Implement restoreAnchor for the matching host and entry.',
    },
    checks: {
      zh: [
        '核对保存时和恢复时的 hostType 与 entry。',
        '用 registry.get(hostType, entry) 找到选中的适配器，检查它是否实现了 restoreAnchor。',
        '用该适配器保存的锚点测试恢复，确认原内容和位置都能还原。',
      ],
      en: [
        'Compare the saved hostType and entry with those used for restoration.',
        'Use registry.get(hostType, entry) to verify that the selected adapter implements restoreAnchor.',
        'Restore an anchor saved with that adapter and verify its content and position.',
      ],
    },
  },
  U51504: {
    api: 'EmbedReferencedUnitApiResolverRegistryService.register',
    zh: {
      title: '引用文档 API 解析器重复注册',
      why: '已经有引用文档的 API 解析器使用这个注册 ID。',
      fix: '检查 registrationId。移除重复注册，或给不同解析器分配不同 ID。',
    },
    en: {
      title: 'Duplicate referenced unit API resolver',
      why: 'A resolver already uses this identity.',
      fix: 'Keep one API resolver per registered identity.',
    },
    before: 'for (const ref of references) {\n  registry.register(resolver)\n  openReference(ref)\n}',
    after: 'registry.register(resolver)\nfor (const ref of references) {\n  openReference(ref)\n}',
  },
  U51505: {
    api: 'EmbedCapabilityRegistryService.register',
    zh: {
      title: '嵌入能力重复注册',
      why: '同一宿主、子文档类型和入口已经注册过嵌入能力。',
      fix: '检查 hostType、childType 和 entry。相同组合只注册一次。',
    },
    en: {
      title: 'Duplicate embed capability',
      why: 'The same host, child and entry combination was registered twice.',
      fix: 'Remove duplicate registrations for the same combination.',
    },
    before: 'for (const unit of documents) {\n  registry.register(capability)\n  loadEmbeds(unit)\n}',
    after: 'registry.register(capability)\nfor (const unit of documents) {\n  loadEmbeds(unit)\n}',
  },
  U51506: {
    api: 'registerDataProvider',
    zh: {
      title: '资源提供器标识重复',
      why: '同一资源能力下已有提供器使用这个注册 ID。',
      fix: '检查该能力下所有提供器的 registrationId，给每个实现分配唯一 ID。',
    },
    en: {
      title: 'Duplicate resource provider ID',
      why: 'Two providers share an ID for the same capability.',
      fix: 'Give each provider a unique ID within the capability.',
    },
    before:
      "registry.registerDataProvider({ ...cache, registrationId: 'sales' })\nregistry.registerDataProvider({ ...remote, registrationId: 'sales' })",
    after:
      "registry.registerDataProvider({ ...cache, registrationId: 'sales' })\nregistry.registerDataProvider({ ...remote, registrationId: 'sales-api' })",
  },
  U51507: {
    api: 'EmbedHostAdapterRegistryService.createAnchor',
    zh: {
      title: '缺少嵌入宿主适配器',
      why: '当前宿主类型和嵌入入口没有匹配的适配器。',
      fix: '先注册宿主适配器，核对使用时传入的 hostType 和 entry 与注册值一致。',
    },
    en: {
      title: 'Embed host adapter is missing',
      why: 'No adapter matches the requested host type and entry.',
      fix: 'Register an adapter matching params.hostType and params.entry before calling createAnchor.',
    },
    before: 'registry.createAnchor(params)',
    after: 'registry.register(adapter)\nregistry.createAnchor(params)',
  },
  U51508: {
    api: 'FEmbed.setBounds',
    zh: {
      title: '嵌入对象位置或尺寸无效',
      why: '用隐藏容器的 clientWidth 调整嵌入对象时，读到的宽度可能是 0。宽高不大于 0，或任何坐标、尺寸不是有限数时，更新会失败。',
      fix: 'left、top、width、height 都必须是有限数，其中 width 和 height 还要大于 0。',
    },
    en: {
      title: 'Invalid embed bounds',
      why: 'A hidden container can report a clientWidth of 0. Updating an embed fails if either dimension is zero or negative, or if any coordinate or dimension is not finite.',
      fix: 'Use finite coordinates and positive finite dimensions.',
    },
    before: 'const width = container.clientWidth\nembed.setBounds({ left: 0, top: 0, width, height: 80 })',
    after: 'const width = container.clientWidth || 320\nembed.setBounds({ left: 0, top: 0, width, height: 80 })',
  },
  U51509: {
    api: 'FUniver.createEmbed',
    zh: {
      title: '浮动嵌入对象缺少位置配置',
      why: '为工作表创建浮动嵌入对象时，位置参数的结构不正确。',
      fix: '检查 host.context.placement 是否为对象。不要把 left、top、width、height 等定位字段直接放在 context 上。',
    },
    en: {
      title: 'Missing floating sheet placement',
      why: 'Position fields were passed outside the placement object.',
      fix: 'Put the placement object under host.context. Nest left, top, width and height under placement.bounds for a position anchor.',
    },
    before:
      "const context = { subUnitId, left: 80, top: 60, width: 320, height: 180 }\nuniverAPI.createEmbed({\n  host: { unitId, surface: FEmbedHostSurface.SheetFloating, context },\n  content: { unitType: UniverInstanceType.UNIVER_DOC, ref: '#unit=child&type=doc' },\n})",
    after:
      "const context = {\n  subUnitId,\n  placement: {\n    kind: SheetDrawingAnchorType.Position,\n    bounds: { left: 80, top: 60, width: 320, height: 180 },\n  },\n}\nuniverAPI.createEmbed({\n  host: { unitId, surface: FEmbedHostSurface.SheetFloating, context },\n  content: { unitType: UniverInstanceType.UNIVER_DOC, ref: '#unit=child&type=doc' },\n})",
  },
  U51510: {
    api: 'EmbedResourceRefProviderRegistryService.getDataProvider',
    zh: {
      title: '资源提供器优先级冲突',
      why: '多个资源提供器都匹配当前请求，且最高优先级相同。',
      fix: '缩小各自的匹配范围，或调整 priority，让最高优先级只对应一个提供器。',
    },
    en: {
      title: 'Ambiguous resource providers',
      why: 'Multiple matching providers have the highest priority.',
      fix: 'Narrow their match conditions or choose distinct priorities.',
    },
    before:
      'registry.registerDataProvider({ ...cache, priority: 10 })\nregistry.registerDataProvider({ ...remote, priority: 10 })\nregistry.getDataProvider(ref)',
    after:
      'registry.registerDataProvider({ ...cache, priority: 10 })\nregistry.registerDataProvider({ ...remote, priority: 5 })\nregistry.getDataProvider(ref)',
  },
  U51511: {
    api: 'EmbedReferencedUnitManagerService',
    zh: {
      title: '缺少引用资源提供器',
      why: '找不到能读取或监听目标资源的提供器。',
      fix: '核对引用的资源类型与请求的能力，在发起请求前注册能处理它们的提供器。',
    },
    en: {
      title: 'Referenced resource provider is missing',
      why: 'No provider can read or watch the resource.',
      fix: 'Check the reference type and register a provider with the required capability.',
    },
    checks: {
      zh: [
        '检查请求是加载文档还是读取其数据，分别查看 listUnitProviders() 或 listDataProviders()。',
        '对照资源引用和文档类型检查提供器的 match。',
        '在同一注册表调用 registerUnitProvider 或 registerDataProvider 后，再用原引用重试。',
      ],
      en: [
        'For document loading inspect listUnitProviders(). For data reads inspect listDataProviders().',
        "Compare each provider's match with the reference and document type.",
        'Use registerUnitProvider or registerDataProvider on the same registry and retry the original reference.',
      ],
    },
  },
  U51601: {
    api: 'EmbedMountService',
    zh: {
      title: '缺少适用的子文档视图',
      why: '当前子文档类型没有可用的视图，或视图不支持所选布局。',
      fix: '注册对应 childType 的子视图，检查 supportedLayouts 是否包含当前布局。',
    },
    en: {
      title: 'No compatible embedded child view',
      why: 'The child view is missing or cannot use this layout.',
      fix: 'Register a child view for the type and choose a supported layout.',
    },
    checks: {
      zh: [
        '从挂载请求中读取 childType 和 layout。',
        '找到为该 childType 注册的子视图，检查它的 supportedLayouts。',
        '选择子视图和宿主都支持的布局，再发起挂载。',
      ],
      en: [
        'Read childType and layout from the mount request.',
        'Locate the child view registered for childType and inspect its supportedLayouts.',
        'Retry with a layout supported by both the view and its host.',
      ],
    },
  },
  U51602: {
    api: 'EmbedChildViewRegistryService.register',
    zh: {
      title: '嵌入子文档视图重复注册',
      why: '同一子文档类型已经注册过嵌入视图。',
      fix: '检查注册时传入的 childType。每种子文档类型只注册一个视图。',
    },
    en: {
      title: 'Duplicate embedded child view',
      why: 'A view already handles this child type.',
      fix: 'Register one view per child type.',
    },
    before: 'for (const ref of references) {\n  registry.register(view)\n  mountPreview(ref)\n}',
    after: 'registry.register(view)\nfor (const ref of references) {\n  mountPreview(ref)\n}',
  },
  U51603: {
    api: 'EmbedHostContainerRegistryService.register',
    zh: {
      title: '嵌入宿主容器重复注册',
      why: '这个宿主和入口已经注册过嵌入容器。',
      fix: '检查 hostType 和 entry 对应的容器注册逻辑，避免多个插件为同一入口重复注册。',
    },
    en: {
      title: 'Duplicate embed host container',
      why: 'The host type and entry already have a container.',
      fix: 'Keep one container registration for the pair.',
    },
    before: 'for (const sheet of workbook.getSheets()) {\n  registry.register(container)\n  loadEmbeds(sheet)\n}',
    after: 'registry.register(container)\nfor (const sheet of workbook.getSheets()) {\n  loadEmbeds(sheet)\n}',
  },
  U51604: {
    api: 'EmbedFloatingMenuRegistryService.register',
    zh: {
      title: '嵌入浮动菜单重复注册',
      why: '同一嵌入场景已经注册过浮动菜单。',
      fix: '按 hostType、entry 和 childType 去重。替换菜单前先释放旧注册。',
    },
    en: {
      title: 'Duplicate floating embed menu',
      why: 'Two menus target the same host, entry and child type.',
      fix: 'Dispose the old menu before registering its replacement.',
    },
    before: 'registry.register(menu)\nregistry.register(nextMenu)',
    after: 'const registration = registry.register(menu)\nregistration.dispose()\nregistry.register(nextMenu)',
  },
  U51605: {
    api: 'EmbedReadonlyPreviewRegistryService.register',
    zh: {
      title: '只读预览提供器重复注册',
      why: '当前子文档类型已经有只读预览实现。',
      fix: '检查预览提供器的 childType。每种子文档类型只注册一个预览提供器。',
    },
    en: {
      title: 'Duplicate read-only preview provider',
      why: 'A preview provider already handles this child type.',
      fix: 'Register one read-only preview per child type.',
    },
    before: 'for (const ref of references) {\n  registry.register(preview)\n  mountPreview(ref)\n}',
    after: 'registry.register(preview)\nfor (const ref of references) {\n  mountPreview(ref)\n}',
  },
  U51606: {
    api: 'EmbedMountService',
    zh: {
      title: '缺少适用的嵌入宿主容器',
      why: '当前宿主找不到嵌入容器，或容器不支持所选布局。',
      fix: '按 hostType 和 entry 注册宿主容器，并确认它支持当前布局。',
    },
    en: {
      title: 'No compatible embed host container',
      why: 'The container is missing or does not support this layout.',
      fix: 'Check hostType and entry, then select a supported layout.',
    },
    checks: {
      zh: [
        '核对请求的 hostType、entry 和 layout。',
        '在当前实例的宿主容器注册表中查找相同的 hostType 和 entry。',
        '确认 registry.supports(hostType, entry, layout) 返回 true 后再挂载。',
      ],
      en: [
        'Check hostType, entry and layout on the mount request.',
        "Look up the same hostType and entry in this instance's host container registry.",
        'Confirm that registry.supports(hostType, entry, layout) returns true before mounting.',
      ],
    },
  },
  U51701: {
    api: 'ReferencedUnitViewer.UnitList',
    zh: {
      title: '缺少引用文档查看器上下文',
      why: '引用文档的查看器组件无法取得上层提供的上下文。',
      fix: '用 ReferencedUnitViewer.Provider 包裹 UnitList 和 Viewport，让它们共享同一个查看会话。',
    },
    en: {
      title: 'Referenced unit viewer provider is missing',
      why: 'The hook ran outside the viewer context.',
      fix: 'Wrap UnitList and Viewport in the same ReferencedUnitViewer.Provider so they share a viewer session.',
    },
    before: '<ReferencedUnitViewer.UnitList />',
    after:
      '<ReferencedUnitViewer.Provider session={session}>\n  <ReferencedUnitViewer.UnitList />\n</ReferencedUnitViewer.Provider>',
  },
  U51801: {
    api: 'DataFieldManager.compileRecordFilter',
    zh: {
      title: '缺少记录筛选函数',
      why: '透视表需要按记录筛选，但宿主没有提供筛选条件的计算逻辑。',
      fix: '在宿主的数据字段管理器中实现 compileRecordFilter，返回判断一条记录是否匹配的函数。',
    },
    en: {
      title: 'Record filter evaluator is missing',
      why: 'The pivot needs record filtering but the host supplies no evaluator.',
      fix: 'Implement compileRecordFilter to return a predicate for each rule.',
    },
    checks: {
      zh: [
        '从调用栈找到传给透视表的 DataFieldManager 子类。',
        '为它实现 compileRecordFilter(filter)，返回接收 IDataFieldValue 并返回布尔值的函数。',
        '用一条应保留和一条应排除的记录验证。表格实现可参考 SheetsPivotDataFieldManager。',
      ],
      en: [
        'Identify the DataFieldManager subclass supplied to the pivot table.',
        'Implement compileRecordFilter(filter) so it returns a function from IDataFieldValue to boolean.',
        'Test a matching and a nonmatching record. See SheetsPivotDataFieldManager for the sheet implementation.',
      ],
    },
  },
  U51901: {
    api: 'FPdfPage.insertAnnotation',
    zh: {
      title: '墨迹批注路径为空',
      why: 'PDF 墨迹批注没有绘制路径，或某条路径缺少采样点。',
      fix: 'ink.paths 至少包含一条路径。每条路径由一个或多个 [x, y] 坐标对组成，坐标单位是 PDF 点。',
    },
    en: {
      title: 'Ink annotation path is empty',
      why: 'The annotation lacks a path or a path has no sample points.',
      fix: 'Supply at least one ink path. Each path must contain one or more [x, y] pairs measured in PDF points.',
    },
    before:
      'const paths = strokes.map(stroke => stroke.points)\npage.insertAnnotation({\n  ...options, annotationType: PdfAnnotationType.INK,\n  ink: { paths },\n})',
    after:
      'const paths = strokes\n  .map(stroke => stroke.points)\n  .filter(points => points.length > 0)\nif (paths.length > 0) {\n  page.insertAnnotation({\n    ...options, annotationType: PdfAnnotationType.INK,\n    ink: { paths },\n  })\n}',
  },
  U51902: {
    api: 'FPdfPage.insertImage',
    zh: {
      title: '图片构建器属于其他 PDF 或页面',
      why: '图片构建器属于另一份 PDF 或另一个页面。',
      fix: '在目标 PDF 的目标页面上创建图片构建器，并把构建结果用于同一页。',
    },
    en: {
      title: 'Image builder belongs to another PDF page',
      why: 'The builder and destination refer to different pages or files.',
      fix: 'Create the image builder on the destination page.',
    },
    before: 'const info = pageA.newImage().setSource(url).setSize(120, 80).build()\npageB.insertImage(info)',
    after: 'const info = pageB.newImage().setSource(url).setSize(120, 80).build()\npageB.insertImage(info)',
  },
  U51903: {
    api: 'FPdfAnnotation.setStyle',
    zh: {
      title: 'PDF 批注透明度越界',
      why: 'PDF 批注的透明度超出了有效范围。',
      fix: '设置 style.opacity 时使用 0 到 1 之间的有限数，例如 0.5。无需修改时省略该字段。',
    },
    en: {
      title: 'PDF annotation opacity is out of range',
      why: 'Opacity is not a finite number between zero and one.',
      fix: 'Convert percentages to fractions before setting opacity.',
    },
    before: 'annotation.setStyle({ opacity: 50 })',
    after: 'annotation.setStyle({ opacity: 0.5 })',
  },
  U51904: {
    api: 'FPdfTableCell.setStyle',
    zh: {
      title: 'PDF 单元格段落对齐方式无效',
      why: 'PDF 表格单元格里的段落不支持当前水平对齐值。',
      fix: '使用 HorizontalAlign 的 LEFT、CENTER、RIGHT、JUSTIFIED 或 BOTH。',
    },
    en: {
      title: 'Invalid PDF cell paragraph alignment',
      why: 'The requested alignment is unsupported in a table cell.',
      fix: 'Use LEFT, CENTER, RIGHT, JUSTIFIED or BOTH from HorizontalAlign.',
    },
    before: "cell.setStyle({ horizontalAlignment: 'middle' })",
    after: 'cell.setStyle({ horizontalAlignment: HorizontalAlign.CENTER })',
  },
  U51905: {
    api: 'FPdfImage.setCrop',
    zh: {
      title: '图片裁剪框没有有效面积',
      why: 'PDF 图片裁剪框的宽度或高度小于等于 0。',
      fix: '确保 right 大于 left，且 bottom 大于 top。检查是否把两条边的坐标写反了。',
    },
    en: {
      title: 'Invalid PDF image crop',
      why: 'The crop has zero or negative width or height.',
      fix: 'Make right greater than left and bottom greater than top.',
    },
    before: 'const left = 20\nconst width = 20\nimage.setCrop({ left, right: width, top: 0, bottom: 40 })',
    after: 'const left = 20\nconst width = 20\nimage.setCrop({ left, right: left + width, top: 0, bottom: 40 })',
  },
  U51906: {
    api: 'FPdfList.changeItemLevel',
    zh: {
      title: 'PDF 列表层级越界',
      why: 'PDF 列表项的层级无效。',
      fix: 'changeItemLevel 接受 0 到 8 之间的整数。第一个列表项用 0。设置子级时，前面必须已有对应的父级列表项。',
    },
    en: {
      title: 'PDF list level is out of range',
      why: 'The level is outside the supported integer range.',
      fix: 'Pass an integer from 0 through 8. Use 0 for the first item. Indent an item only after its parent level exists.',
    },
    before: 'const first = list.getItems()[0]\nlist.changeItemLevel(first.id, first.level - 1)',
    after: 'const first = list.getItems()[0]\nlist.changeItemLevel(first.id, Math.max(0, first.level - 1))',
  },
  U51907: {
    api: 'FPdfList.setStartNumber',
    zh: {
      title: '有序列表起始序号无效',
      why: 'PDF 有序列表的起始序号无效。',
      fix: 'setStartNumber 需要正整数。例如要从第 3 项开始编号，传 3。',
    },
    en: {
      title: 'Invalid PDF list start number',
      why: 'The start number is not a positive integer.',
      fix: 'Pass a positive integer to setStartNumber. For example, pass 3 to number the first item as 3.',
    },
    before: 'const completed = 0\nlist.setStartNumber(completed)',
    after: 'const completed = 0\nlist.setStartNumber(completed + 1)',
  },
  U51908: {
    api: 'FPdfTable.resize',
    zh: {
      title: 'PDF 表格行列数无效',
      why: '调整 PDF 表格大小时提供的行数或列数无效。',
      fix: '传给 resize 的行数和列数都必须是大于 0 的安全整数。如果表格有一行表头，计算行数时也要算上它。',
    },
    en: {
      title: 'Invalid PDF table size',
      why: 'The row or column count is not a positive safe integer.',
      fix: 'Pass positive safe integers for both row and column counts. Include the header row in the total if your table has one.',
    },
    before: 'const rows = orders.filter(order => order.paid)\ntable.resize(rows.length, 3)',
    after: 'const rows = orders.filter(order => order.paid)\ntable.resize(rows.length + 1, 3)',
  },
  U51909: {
    api: 'FPdfImageBuilder.setAbsolutePosition',
    zh: {
      title: 'PDF 位置参数不是有限数',
      why: 'PDF 的位置参数必须是有限数。比如从样式中读到 36pt，直接用 Number 转换就会得到 NaN。',
      fix: '根据错误中的字段名检查坐标等参数，排除 NaN 和无穷值。',
    },
    en: {
      title: 'Non-finite PDF coordinate',
      why: 'The PDF position must be finite. Number returns NaN for a CSS length such as 36pt.',
      fix: 'Check the named field and validate computed coordinates.',
    },
    before: "const left = Number('36pt')\npage.newImage().setAbsolutePosition(left, 72)",
    after: "const left = Number.parseFloat('36pt')\npage.newImage().setAbsolutePosition(left, 72)",
  },
  U51910: {
    api: 'FPdfImageBuilder.setSize',
    zh: {
      title: 'PDF 元素尺寸无效',
      why: 'PDF 图片、页面元素或文本框的尺寸无效。',
      fix: '检查宽高等尺寸参数，确保计算结果是大于 0 的有限数。',
    },
    en: {
      title: 'Invalid PDF element dimensions',
      why: 'A dimension is not positive and finite.',
      fix: 'Give the image, element or text box a positive size.',
    },
    before: 'const width = preview.clientWidth\npage.newImage().setSize(width, 80)',
    after: 'const width = preview.clientWidth\npage.newImage().setSize(width || 120, 80)',
  },
  U51911: {
    api: 'FPdfList.setStartNumber',
    zh: {
      title: '无序列表不能设置起始序号',
      why: '无序列表没有起始序号，不能调用 setStartNumber。',
      fix: '仅在有序列表上设置起始序号。使用项目符号时跳过这次调用。',
    },
    en: {
      title: 'Start number requires an ordered list',
      why: 'An unordered list has no numbering sequence.',
      fix: 'Only set a start number on an ordered list.',
    },
    before: 'bulletList.setStartNumber(2)',
    after: 'orderedList.setStartNumber(2)',
  },
  U51912: {
    api: 'FPdf.insertPage',
    zh: {
      title: 'PDF 插入页位置越界',
      why: 'PDF 新页面的插入位置超出了页数范围。',
      fix: '插入索引从 0 开始。已有 3 页时可传 0 到 3，传 3 或省略索引会追加到末尾。',
    },
    en: {
      title: 'PDF page insertion index is out of bounds',
      why: 'The insertion index falls outside the document.',
      fix: 'Pass a zero-based index through the current page count, inclusive. Omit the index to append a page.',
    },
    before: 'const pageNumber = pdf.getPages().length + 1\npdf.insertPage(pageNumber)',
    after: 'const pageNumber = pdf.getPages().length\npdf.insertPage(pageNumber)',
  },
  U51913: {
    api: 'FPdfTable.getCell',
    zh: {
      title: 'PDF 表格单元格坐标越界',
      why: 'getCell 无法在 PDF 表格中找到指定坐标的单元格。',
      fix: '行列下标需要是从 0 开始的整数。核对表格当前尺寸和目标位置是否有对应单元格。',
    },
    en: {
      title: 'PDF table cell is out of bounds',
      why: 'The requested row or column does not exist.',
      fix: 'Use zero-based integer indices below the current table dimensions.',
    },
    before: 'const lastRow = table.getRowCount()\ntable.getCell(lastRow, 0)',
    after: 'const lastRow = table.getRowCount() - 1\ntable.getCell(lastRow, 0)',
  },
  U51914: {
    api: 'FPdfPage.insertAnnotation',
    zh: {
      title: '不支持该 PDF 批注类型',
      why: '当前 PDF 批注接口不支持传入的类型。',
      fix: '从 PdfAnnotationType 中选择 HIGHLIGHT、UNDERLINE、STRIKEOUT、SQUIGGLY 或 INK。',
    },
    en: {
      title: 'Unsupported PDF annotation type',
      why: 'The annotation geometry cannot be created for this type.',
      fix: 'Choose HIGHLIGHT, UNDERLINE, STRIKEOUT, SQUIGGLY or INK.',
    },
    before: "page.insertAnnotation({ ...options, annotationType: 'label' })",
    after: 'page.insertAnnotation({\n  ...options, annotationType: PdfAnnotationType.HIGHLIGHT,\n})',
  },
  U52001: {
    api: 'createPdfPageThumbnailRenderer',
    zh: {
      title: '非浏览器环境缺少画布工厂',
      why: '在浏览器以外渲染 PDF 缩略图时，没有提供创建画布的方法。',
      fix: '为 createPdfPageThumbnailRenderer 提供 createCanvas 选项，或把缩略图绘制放到浏览器页面。',
    },
    en: {
      title: 'PDF thumbnail canvas factory is missing',
      why: 'The environment cannot create a canvas through document.',
      fix: 'Provide the createCanvas option to createPdfPageThumbnailRenderer or render thumbnails in a browser page.',
    },
    checks: {
      zh: [
        "确认当前执行环境是否提供 document。默认画布工厂依赖 document.createElement('canvas')。",
        '无 DOM 时，在创建渲染器的选项中传入 createCanvas 函数。',
        '确认每次调用都返回一块支持 2D 绘制的新画布，再请求第一页缩略图。',
      ],
      en: [
        "Check whether document exists. The default factory calls document.createElement('canvas').",
        'In a DOM-free runtime, pass createCanvas in the renderer options.',
        'Make sure each call returns a fresh canvas with a 2D context, then request the first thumbnail.',
      ],
    },
  },
  U52002: {
    api: 'UniverPdfsUIWorkerPlugin',
    zh: {
      title: '缩略图入口需要独立 Worker',
      why: 'PDF 缩略图脚本没有运行在独立 Worker 中。',
      fix: '把缩略图入口放入独立的 Web Worker，避免直接在页面主线程加载它。',
    },
    en: {
      title: 'PDF thumbnails require a worker context',
      why: 'The worker entry ran on the main thread.',
      fix: 'Load the thumbnail entry in a dedicated web worker.',
    },
    checks: {
      zh: [
        '检查主线程入口。把 UniverPdfsUIWorkerPlugin 的导入和注册移到独立的 worker.ts。',
        '在 worker.ts 从 @univerjs-pro/pdfs-ui/worker 导入插件，并注册到 Worker 内的 Univer 实例。',
        '确认 Worker 全局存在 postMessage，且不存在 document。',
      ],
      en: [
        'Move the import and registration of UniverPdfsUIWorkerPlugin from the page entry to a dedicated worker.ts.',
        "In worker.ts import the plugin from @univerjs-pro/pdfs-ui/worker and register it on the worker's Univer instance.",
        'Verify that postMessage is available in that scope and document is absent.',
      ],
    },
  },
  U52101: {
    en: {
      title: 'Duplicate pivot cache provider',
      why: 'Another provider already handles this cache kind.',
      fix: 'Keep one provider per kind. Dispose its registration before replacing it.',
    },
    zh: {
      title: '透视表缓存提供器重复注册',
      why: '已有提供器处理同一种透视表缓存。',
      fix: '每种缓存只保留一个提供器。替换前先释放原注册项。',
    },
    api: 'IPivotCacheProviderRegistry.register',
    before: 'registry.register(provider)\nregistry.register(replacement)',
    after: 'const current = registry.register(provider)\ncurrent.dispose()\nregistry.register(replacement)',
  },
  U52102: {
    en: {
      title: 'Missing pivot cache provider',
      why: 'No provider matches reference.kind when acquire runs.',
      fix: 'Register the corresponding provider before calling acquire. A missing cache inside a registered provider is a separate case.',
    },
    zh: {
      title: '透视表缓存提供器未注册',
      why: '调用 acquire 时，没有提供器能处理 reference.kind 对应的缓存类型。',
      fix: '先注册对应类型的提供器，再调用 acquire。提供器已注册但找不到具体缓存时，请单独处理缓存未命中。',
    },
    api: 'IPivotCacheProviderRegistry.acquire',
    before: 'registry.acquire(reference)',
    after: 'registry.register(provider)\nconst handle = registry.acquire(reference)\n// After use\nhandle.dispose()',
  },
  U52301: {
    api: 'FPivotTable.newChart',
    zh: {
      title: '透视图不能单独替换数据源',
      why: '透视图绑定了透视表，不能单独替换它的数据区域。',
      fix: '从透视表调用 newChart(type) 时已绑定数据源。保留这个绑定，改在透视表上调整数据范围。',
    },
    en: {
      title: 'Linked pivot chart source cannot be replaced',
      why: 'A chart bound to a pivot table cannot switch to an independent range.',
      fix: 'A chart created with pivot.newChart(type) already uses that pivot table. Change the range on the pivot table itself.',
    },
    before: 'const builder = pivot.newChart(type)\nbuilder.setSource(range)',
    after: 'const builder = pivot.newChart(type)\nconst info = builder.build()',
  },
  U52302: {
    api: 'createBoundSheetPivotChartBuilder',
    zh: {
      title: '透视图构建器的数据源已锁定',
      why: '修改已有透视图时，构建器沿用原透视表的数据源。调用 setSource 会中止本次修改。',
      fix: '保留原数据源。需要更换数据源时，用新来源创建另一个构建器。',
    },
    en: {
      title: 'Pivot builder source is locked',
      why: 'A builder for an existing pivot chart keeps its source binding. Calling setSource stops the update.',
      fix: 'Keep its original source when editing the chart.',
    },
    checks: {
      zh: [
        '检查构建器是否来自已有的透视图。',
        '只修改标题、样式等配置时，移除 setSource 调用，保留原绑定。',
        '需要换表时，从目标透视表调用 newChart(type) 创建另一张图表。',
      ],
      en: [
        'Check whether the builder was created from an existing pivot chart.',
        'For title or style updates, remove setSource and keep the current binding.',
        'For a different source, call newChart(type) on the target pivot table to create a new chart.',
      ],
    },
  },
  U52401: {
    en: {
      title: 'Invalid slicer window size',
      why: 'maxMemberWindowSize is not a positive integer.',
      fix: 'Set the window size to a positive integer such as 100 or omit it to use the default. Check both the slicer and its UI configuration.',
    },
    zh: {
      title: '切片器窗口大小无效',
      why: 'maxMemberWindowSize 不是正整数。',
      fix: '把窗口大小设为正整数，例如 100。也可以省略配置以使用默认值。检查切片器和 UI 插件两处配置。',
    },
    api: 'UniverSheetsSlicerPlugin',
    before:
      'const visibleRows = Math.floor(panel.clientHeight / 24)\nuniver.registerPlugin(UniverSheetsSlicerPlugin, {\n  maxMemberWindowSize: visibleRows,\n})\nuniver.createUnit(UniverInstanceType.UNIVER_SHEET, data)',
    after:
      'const visibleRows = Math.floor(panel.clientHeight / 24)\nuniver.registerPlugin(UniverSheetsSlicerPlugin, {\n  maxMemberWindowSize: Math.max(1, visibleRows),\n})\nuniver.createUnit(UniverInstanceType.UNIVER_SHEET, data)',
  },
  U52701: {
    api: 'FSlide.insertChart',
    zh: {
      title: '幻灯片图表缺少数据',
      why: '插入幻灯片图表时，数据源没有提供任何值。',
      fix: '先准备非空的数据列表，再执行图表插入。',
    },
    en: {
      title: 'Slide chart source has no values',
      why: 'No data rows are available to build the chart.',
      fix: 'Supply a non-empty list before insertion.',
    },
    before:
      "const values = orders.map(order => [order.month, order.total])\nawait slide.insertChart({\n  ...info, dataSource: { id: 'sales', values },\n})",
    after:
      "const values = orders.map(order => [order.month, order.total])\nif (values.length > 0) {\n  await slide.insertChart({\n    ...info, dataSource: { id: 'sales', values },\n  })\n}",
  },
  U52901: {
    api: 'FSlide.insertTableFromData',
    zh: {
      title: '幻灯片表格数据为空',
      why: '创建幻灯片表格时，传入的二维数组为空，或每一行都为空。',
      fix: "至少提供一个单元格。例如传入 [['标题']] 创建一行一列的表格。",
    },
    en: {
      title: 'Slide table data is empty',
      why: 'All rows are empty or the matrix contains no rows.',
      fix: 'Supply a matrix with at least one cell.',
    },
    before: 'const rows = orders.map(order => [order.month, String(order.total)])\nslide.insertTableFromData(rows)',
    after:
      "const rows = orders.map(order => [order.month, String(order.total)])\nslide.insertTableFromData([['Month', 'Sales'], ...rows])",
  },
  U52902: {
    api: 'FSlide.updateTable',
    zh: {
      title: '缺少幻灯片表格 ID',
      why: '更新幻灯片表格时缺少目标表格的 ID。',
      fix: '用目标表格的构建结果执行更新。保留 info.table.id，并确认 info.element.id 指向当前幻灯片中的已有元素。',
    },
    en: {
      title: 'Slide table ID is missing',
      why: 'The update cannot identify its target table.',
      fix: 'Use the builder result for the target table. Keep info.table.id intact and verify that info.element.id belongs to an element on this slide.',
    },
    before: 'const { id, ...template } = info.table\nslide.updateTable({ ...info, table: template })',
    after: 'const { id, ...template } = info.table\nslide.updateTable({ ...info, table: { ...template, id } })',
  },
  U53001: {
    api: 'FSlide.createPositionCommentAsync',
    zh: {
      title: '幻灯片评论坐标未归一化',
      why: '幻灯片评论的位置需要相对坐标，当前 x 或 y 超出了允许范围。',
      fix: '将两个坐标都换算为 0 到 1 之间的值。例如页面中心传 x 为 0.5、y 为 0.5。',
    },
    en: {
      title: 'Slide comment position is out of bounds',
      why: 'A coordinate is outside the normalized interval.',
      fix: 'Convert each coordinate to a fraction from zero to one.',
    },
    before: 'await slide.createPositionCommentAsync({ x: 50, y: 50 }, content)',
    after: 'await slide.createPositionCommentAsync({ x: 0.5, y: 0.5 }, content)',
  },
  U53101: {
    api: 'UniverTelemetryPlugin',
    zh: {
      title: '缺少遥测上报服务',
      why: '遥测插件启动时没有找到上报服务。',
      fix: '将实现 ITelemetryService 的类传给 service。插件会用这个类创建实例。',
    },
    en: {
      title: 'Telemetry service is missing',
      why: 'The plugin has no service to receive events.',
      fix: 'Pass the class implementing ITelemetryService as service. The plugin constructs the instance.',
    },
    before: 'univer.registerPlugin(UniverTelemetryPlugin, {})',
    after: 'univer.registerPlugin(UniverTelemetryPlugin, {\n  service: HostTelemetryService,\n})',
  },
  U53301: {
    api: 'updateSheetChartDrawingLayout',
    zh: {
      title: '无法更新工作表中的图表布局',
      why: '更新图表布局时，找不到目标图表的绘图对象，或工作表的布局服务还不可用。',
      fix: '从当前工作表获取仍存在的图表，核对 unitId、subUnitId 和 chartId。等工作表布局初始化完成后再更新图表。',
    },
    en: {
      title: 'Cannot update the chart layout',
      why: 'The update could not find the chart drawing or the worksheet layout services were unavailable.',
      fix: 'Get an existing chart on the current sheet. Verify unitId, subUnitId and chartId, and wait for the worksheet layout to initialize.',
    },
    before:
      'const chartId = savedSelection.chartId\nupdateSheetChartDrawingLayout(\n  { ...context, chartId },\n  { anchor: { row: 0, column: 2 } },\n)',
    after:
      'const chartId = currentSelection.chartId\nupdateSheetChartDrawingLayout(\n  { ...context, chartId },\n  { anchor: { row: 0, column: 2 } },\n)',
  },
  U53302: {
    api: 'resolveSourceSpecOrThrow',
    zh: {
      title: '工作表图表数据源无效',
      why: '图表引擎无法把数据源解析为工作表范围。常见原因是范围格式错误、跨工作簿引用，或多个数据序列的长度和方向不一致。',
      fix: '按错误消息中的字段路径定位数据源。先检查范围格式，再检查它指向的工作表和数据维度。',
    },
    en: {
      title: 'Invalid sheet chart source',
      why: 'The chart engine cannot resolve the source to worksheet ranges. Common causes include malformed ranges, cross-workbook references and vectors with incompatible lengths or directions.',
      fix: 'Use the field path in the diagnostic to locate the source. Check its range format, worksheet and dimensions.',
    },
    checks: {
      zh: [
        '检查 range 和 ranges 是否同时出现，单块区域只用 range。',
        '核对 sheetId 和单元格地址，确认来源属于当前工作簿。',
        '使用多个区域时，检查每个区域是否为单行或单列，并逐一比较方向和长度。',
      ],
      en: [
        'Check for both range and ranges. For a single block specify only range.',
        'Verify the sheetId and cell address against the current workbook.',
        'For multiple vectors, check that each spans one row or one column and that their orientations and lengths match.',
      ],
    },
  },
  U53303: {
    api: 'FSheetChart.setHeader',
    zh: {
      title: '图表标题映射无效',
      why: '调用 setHeader 时未提供合法的标题映射，或多数据源的标题索引超出了数据源数量。',
      fix: '使用 Literals 时，values 的每个值都必须是字符串。键是从 0 开始的序列索引。例如两个数据源只能用 0 和 1。',
    },
    en: {
      title: 'Invalid chart header mapping',
      why: 'A title is malformed or its series index is outside the source.',
      fix: 'For Literals, supply a string for each entry in values. Keys are zero-based series indices. With two sources the valid keys are 0 and 1.',
    },
    before:
      'const year = 2026\nawait chart.setHeader({\n  type: ChartSourceHeaderTitleType.Literals,\n  values: { 0: year },\n})',
    after:
      'const year = 2026\nawait chart.setHeader({\n  type: ChartSourceHeaderTitleType.Literals,\n  values: { 0: String(year) },\n})',
  },
  U53304: {
    api: 'FSheetChart.moveTo',
    zh: {
      title: '图表不能跨工作簿移动',
      why: '调用图表 moveTo 时，目标工作表属于另一个工作簿。',
      fix: '从当前图表所在工作簿取得目标工作表。',
    },
    en: {
      title: 'Cannot move a chart between workbooks',
      why: 'The target sheet belongs to a different workbook.',
      fix: "Choose a destination in the chart's current workbook.",
    },
    before: 'await chart.moveTo(otherWorkbook.getActiveSheet())',
    after: 'await chart.moveTo(workbook.getActiveSheet())',
  },
  U53305: {
    api: 'FWorkbook.insertChartSheet',
    zh: {
      title: '图表工作表缺少有效数据范围',
      why: 'insertChartSheet 无法解析数据范围。例如，数据源的 range 是空字符串。',
      fix: '在 range 中填入有效的单元格范围，例如 A1:B5，并指定来源工作表的 sheetId。',
    },
    en: {
      title: 'Invalid chart sheet source range',
      why: 'insertChartSheet could not parse the source range. An empty range string triggers this error.',
      fix: 'Specify a non-empty range such as A1:B5 and the source sheetId.',
    },
    before:
      'const range = rangeInput.value.trim()\nconst info = builder.setSource({ sheetId: sheet.getSheetId(), range }).build()\nawait workbook.insertChartSheet(info)',
    after:
      "const range = rangeInput.value.trim() || 'A1:B5'\nconst info = builder.setSource({ sheetId: sheet.getSheetId(), range }).build()\nawait workbook.insertChartSheet(info)",
  },
  U53306: {
    api: 'FWorkbook.insertChartSheet',
    zh: {
      title: '图表数据源没有指向本工作簿的普通工作表',
      why: '图表工作表自身没有单元格。单独传入 A1:B5 没有指定来源工作表，引用其他工作簿或图表工作表也会失败。',
      fix: '在数据源中明确指定当前工作簿内普通工作表的 sheetId，或使用带工作表名的范围，如 Data!A1:B5。',
    },
    en: {
      title: 'Chart data must come from a grid sheet in this workbook',
      why: 'A chart sheet has no cells. A range such as A1:B5 alone does not identify a source sheet. Another workbook or a chart sheet is also invalid.',
      fix: 'Specify the sheetId of a grid sheet in this workbook, or qualify the range with its sheet name as in Data!A1:B5.',
    },
    before: "const info = builder.setSource('A1:B5').build()\nawait workbook.insertChartSheet(info)",
    after:
      "const info = builder.setSource({\n  sheetId: sheet.getSheetId(), range: 'A1:B5',\n}).build()\nawait workbook.insertChartSheet(info)",
  },
  U53307: {
    api: 'FWorkbook.insertChartSheet',
    zh: {
      title: '图表工作表名称或索引无效',
      why: '插入位置越界，或图表工作表名称无效。例如，找不到指定的工作表时，findIndex 会返回 -1。',
      fix: '省略可选项，或提供有效表名和 0 到当前工作表数之间的整数索引，包含两端。',
    },
    en: {
      title: 'Invalid chart sheet name or index',
      why: 'The insertion index is out of range or the chart sheet name is invalid. For example, findIndex returns -1 when the requested sheet is missing.',
      fix: 'Choose a valid unused name and an integer from zero through the sheet count, or omit the options.',
    },
    before:
      "const index = tabs.findIndex(tab => tab.name === 'Summary')\nawait workbook.insertChartSheet(info, {\n  name: 'Sales chart', index,\n})",
    after:
      "const index = tabs.findIndex(tab => tab.name === 'Summary')\nawait workbook.insertChartSheet(info, {\n  name: 'Sales chart', index: Math.max(0, index),\n})",
  },
  U53901: {
    api: 'FFilterViewContext.setDraft',
    zh: {
      title: '筛选视图草稿无效',
      why: '清空筛选条件时删除了整个绑定，草稿就不再包含有效的数据范围。select 和 setDraft 要求草稿恰好保留一个有效绑定，且没有排序规则。',
      fix: '传入合法的视图对象，仅包含一个有范围且未失效的绑定，并将 sort.rules 设为空数组。',
    },
    en: {
      title: 'Invalid filter view draft',
      why: 'Removing the binding to clear the filters also drops the data range. Both select and setDraft require exactly one valid range binding with no sort rules.',
      fix: 'Provide one active binding with a range and clear sort.rules.',
    },
    before:
      'const filters = view.filters.filter(item => item.id !== activeBinding.id)\nawait context.setDraft({ ...view, filters })',
    after: 'const binding = { ...activeBinding, columns: [] }\nawait context.setDraft({ ...view, filters: [binding] })',
  },
  U53902: {
    api: 'evaluateFilterViewRows',
    zh: {
      title: '筛选视图分页参数无效',
      why: 'evaluateFilterViewRows 的 offset 或 limit 无效。',
      fix: 'offset 使用非负安全整数，limit 使用正安全整数。',
    },
    en: {
      title: 'Invalid filter view pagination',
      why: 'The offset or limit is not a valid safe integer.',
      fix: 'Use a nonnegative safe integer for offset and a positive safe integer for limit.',
    },
    before:
      'const pageIndex = 0\nconst limit = 50\nawait sheet.evaluateFilterViewRows(view, {\n  offset: (pageIndex - 1) * limit, limit,\n})',
    after:
      'const pageIndex = 0\nconst limit = 50\nawait sheet.evaluateFilterViewRows(view, {\n  offset: pageIndex * limit, limit,\n})',
  },
  U53903: {
    api: 'evaluateFilterViewRows',
    zh: {
      title: '找不到筛选视图绑定',
      why: 'evaluateFilterViewRows 指定的 bindingId 不属于传入视图。',
      fix: '从当前传入的 view.filters 取得绑定 ID，或省略 bindingId。',
    },
    en: {
      title: 'Unknown filter view binding',
      why: 'The requested binding ID is absent from this view.',
      fix: 'Choose an ID from view.filters or omit bindingId.',
    },
    before: 'await sheet.evaluateFilterViewRows(view, {\n  ...page, bindingId: previousView.filters[0].id,\n})',
    after: 'await sheet.evaluateFilterViewRows(view, {\n  ...page, bindingId: view.filters[0].id,\n})',
  },
  U53904: {
    api: 'FWorkbook.checkFilterViewExport',
    zh: {
      title: '缺少筛选视图导出检查器',
      why: 'checkFilterViewExport 找不到用于检查 XLSX 兼容性的实现。',
      fix: '如果插件没有配置 checkXlsx，就把检查函数传给 checkFilterViewExport。该函数接收工作簿快照并返回兼容性检查结果。',
    },
    en: {
      title: 'Filter view export checker is missing',
      why: 'The export path has no XLSX checker.',
      fix: 'When the plugin does not supply checkXlsx, pass it to checkFilterViewExport. The checker takes a workbook snapshot and returns compatibility results.',
    },
    before: 'await workbook.checkFilterViewExport()',
    after: 'await workbook.checkFilterViewExport({ checkXlsx })',
  },
  U54401: {
    api: 'getSlicerSelectionFromPivotManualFilter',
    zh: {
      title: '透视筛选选中状态冲突',
      why: '同一个透视表成员同时出现在 checkedItems 和 partialItems 中。',
      fix: '保证两个数组互不相交，每个成员只保留一种选中状态。',
    },
    en: {
      title: 'Conflicting pivot filter states',
      why: 'An item is both checked and partially checked.',
      fix: 'Keep checkedItems and partialItems disjoint. An item cannot be both fully and partially selected.',
    },
    before:
      'const checked = selected\ngetSlicerSelectionFromPivotManualFilter(\n  field, checked, partial, current, false,\n)',
    after:
      'const checked = selected.filter(item => !partial.includes(item))\ngetSlicerSelectionFromPivotManualFilter(\n  field, checked, partial, current, false,\n)',
  },
  U54402: {
    api: 'getSlicerSelectionFromPivotManualFilter',
    zh: {
      title: '透视筛选项重复或不存在',
      why: '透视表筛选列表含有重复项或不在字段成员集合中的项。',
      fix: '依据 field.items 构造 checkedItems 和 partialItems，并分别去重。',
    },
    en: {
      title: 'Invalid pivot filter member',
      why: 'A filter array repeats a member or uses an unknown item.',
      fix: 'Deduplicate both arrays and use only members from field.items.',
    },
    before:
      'const checked = [...previous, ...selected]\ngetSlicerSelectionFromPivotManualFilter(\n  field, checked, [], current, false,\n)',
    after:
      'const checked = [...new Set([...previous, ...selected])]\ngetSlicerSelectionFromPivotManualFilter(\n  field, checked, [], current, false,\n)',
  },
  U54601: {
    api: 'useDndContext',
    zh: {
      title: '缺少拖放上下文',
      why: 'Draggable 或 Droppable 在 DragDropContext 外部渲染。',
      fix: '在同一 React 树中用 DragDropContext 包裹参与拖放的两个组件。',
    },
    en: {
      title: 'Drag and drop context is missing',
      why: 'A draggable or droppable component rendered outside its context.',
      fix: 'Wrap both participants in the same DragDropContext.',
    },
    before: '<Draggable draggableId="sales" index={0}>\n  {renderField}\n</Draggable>',
    after:
      '<DragDropContext onDragEnd={moveField}>\n  <Droppable droppableId="columns">\n    {() => (\n      <Draggable draggableId="sales" index={0}>\n        {renderField}\n      </Draggable>\n    )}\n  </Droppable>\n</DragDropContext>',
  },
  U55501: {
    api: 'IDocChartSnapshotRendererService',
    zh: {
      title: '文档图表缺少快照渲染器',
      why: '文档使用默认图表快照渲染器，但宿主没有 document。',
      fix: '在浏览器中生成快照，或提供适用当前环境的 IDocChartSnapshotRendererService。',
    },
    en: {
      title: 'Document chart snapshot renderer is missing',
      why: 'The default renderer requires a browser document.',
      fix: 'Run in a browser or provide a renderer for the current host.',
    },
    checks: {
      zh: [
        '检查生成快照的代码是否运行在没有 document 的进程中。',
        '有浏览器页面时，把快照任务交给页面执行。',
        '必须在服务端执行时，为同一实例提供 IDocChartSnapshotRendererService，实现 render 并返回图片字符串。',
      ],
      en: [
        'Check whether snapshot generation runs in a process without document.',
        'If a browser page is available, render the snapshot there.',
        'For server rendering, provide IDocChartSnapshotRendererService on the same instance and implement render to return an image string.',
      ],
    },
  },
  U57701: {
    api: 'buildResizeRowActions',
    zh: {
      title: '调整行高的行索引越界',
      why: '调用 buildResizeRowActions 时，row 没有指向指定表格中的行。',
      fix: '从传入文档的 tableSource 取得目标表格，使用从 0 开始且小于 tableRows.length 的整数。',
    },
    en: {
      title: 'Document table row is out of bounds',
      why: 'The selected row does not exist in the target table.',
      fix: 'Read tableSource and choose an integer below tableRows.length.',
    },
    before: 'const row = rowIds.indexOf(selectedId)\nbuildResizeRowActions({ ...params, row })',
    after: 'const row = rowIds.indexOf(selectedId)\nif (row >= 0) {\n  buildResizeRowActions({ ...params, row })\n}',
  },
  U57702: {
    api: 'buildResizeColumnActions',
    zh: {
      title: '调整列宽的列索引越界',
      why: '调用 buildResizeColumnActions 时，column 没有指向指定表格中的列。',
      fix: '从传入文档的 tableSource 取得目标表格，使用从 0 开始且小于 tableColumns.length 的整数。',
    },
    en: {
      title: 'Document table column is out of bounds',
      why: 'The selected column does not exist in the target table.',
      fix: 'Read tableSource and choose an integer below tableColumns.length.',
    },
    before: 'const column = columnIds.indexOf(selectedId)\nbuildResizeColumnActions({ ...params, column })',
    after:
      'const column = columnIds.indexOf(selectedId)\nif (column >= 0) {\n  buildResizeColumnActions({ ...params, column })\n}',
  },
  U58501: {
    api: 'SetBoardPermissionsCommand',
    zh: {
      title: '白板批量权限参数无效',
      why: '未选中白板元素时，批量修改的目标列表为空。传入无效的元素 ID 或权限策略也会触发此错误。',
      fix: '先确认协同配置已启用 UnitObject.BoardElement 权限，再为每个元素传入对象 ID 和策略。policy 为 null 时清除该元素的策略。',
    },
    en: {
      title: 'Invalid board permission batch',
      why: 'With no board elements selected, the batch contains no changes. Invalid object IDs or policies also trigger this error.',
      fix: 'Enable UnitObject.BoardElement permissions in the collaboration configuration. Provide the object ID and policy for each element. Pass null to clear the policy.',
    },
    before:
      'const changes = selectedIds.map(id => ({\n  objectId: getBoardElementPermissionObjectId(pageId, id),\n  policy: null,\n}))\nawait commands.executeCommand(SetBoardPermissionsCommand.id, { unitId, changes })',
    after:
      'const changes = selectedIds.map(id => ({\n  objectId: getBoardElementPermissionObjectId(pageId, id),\n  policy: null,\n}))\nif (changes.length > 0) {\n  await commands.executeCommand(SetBoardPermissionsCommand.id, { unitId, changes })\n}',
  },
  U58502: {
    api: 'createBoardPermissionPoint',
    zh: {
      title: '不支持该白板权限操作',
      why: '调用白板权限接口时，指定了白板级别不支持的操作。',
      fix: '整板只支持 Edit、Copy、Print、Export 和 Comment。',
    },
    en: {
      title: 'Unsupported board permission action',
      why: 'The action is unavailable for the entire board.',
      fix: 'Choose Edit, Copy, Print, Export or Comment.',
    },
    before: 'createBoardPermissionPoint(unitId, unitId, UnitAction.Duplicate)',
    after: 'createBoardPermissionPoint(unitId, unitId, UnitAction.Copy)',
  },
  U58503: {
    api: 'createBoardPermissionPoint',
    zh: {
      title: '不支持该白板元素权限操作',
      why: '调用白板元素权限接口时，指定了 Edit 以外的操作。',
      fix: '对元素使用 UnitAction.Edit。整板操作的 objectId 应等于 unitId。',
    },
    en: {
      title: 'Unsupported board element action',
      why: 'The action only applies at board level.',
      fix: 'Use Edit on an element or target the whole board.',
    },
    before: 'createBoardPermissionPoint(unitId, elementObjectId, UnitAction.Print)',
    after: 'createBoardPermissionPoint(unitId, elementObjectId, UnitAction.Edit)',
  },
  U58504: {
    api: 'createBoardPermissionPoint',
    zh: {
      title: '白板权限对象标识无效',
      why: '白板权限的 objectId 既不是当前白板 ID，也没有元素标识前缀。',
      fix: '整板使用 unitId，元素使用 getBoardElementPermissionObjectId(pageId, elementId) 的返回值。',
    },
    en: {
      title: 'Invalid board permission object',
      why: 'The object ID identifies neither the board nor a valid element.',
      fix: 'Use unitId for the whole board or call getBoardElementPermissionObjectId(pageId, elementId) for an element.',
    },
    before: 'createBoardPermissionPoint(unitId, elementId, UnitAction.Edit)',
    after:
      'const objectId = getBoardElementPermissionObjectId(pageId, elementId)\ncreateBoardPermissionPoint(unitId, objectId, UnitAction.Edit)',
  },
  U58601: {
    api: 'IBoardChartSnapshotRendererService',
    zh: {
      title: '白板图表缺少快照渲染器',
      why: '白板使用默认图表快照渲染器，但宿主没有 document。',
      fix: '在浏览器中生成快照，或提供适用当前环境的 IBoardChartSnapshotRendererService。',
    },
    en: {
      title: 'Board chart snapshot renderer is missing',
      why: 'The default renderer cannot run without a browser document.',
      fix: 'Use a browser or supply a board snapshot renderer for the host.',
    },
    checks: {
      zh: [
        '检查生成白板图表快照的进程是否有 document。',
        '有浏览器页面时，在页面中生成图表快照。',
        '无 DOM 时，在创建白板图表的同一实例上提供 IBoardChartSnapshotRendererService，实现 render 并返回图片字符串。',
      ],
      en: [
        'Check whether the board snapshot process has access to document.',
        'When a browser page is available, generate the snapshot there.',
        'In a DOM-free host, provide IBoardChartSnapshotRendererService on the same instance and implement render to return an image string.',
      ],
    },
  },
  U59801: {
    api: 'analyzeBoardRenderedLayout',
    zh: {
      title: '标签自动匹配距离无效',
      why: '白板渲染布局分析收到负数或非有限的 maximumAutomaticLabelDistance。',
      fix: '省略该选项或传入大于等于 0 的有限数值。',
    },
    en: {
      title: 'Invalid automatic label distance',
      why: 'The maximum label distance is negative or non-finite.',
      fix: 'Omit the option or provide a non-negative finite distance.',
    },
    before:
      'const labelGap = settings.labelOffset\nanalyzeBoardRenderedLayout(unitId, data, order, resolve, padding, {\n  maximumAutomaticLabelDistance: labelGap,\n})',
    after:
      'const labelGap = settings.labelOffset\nanalyzeBoardRenderedLayout(unitId, data, order, resolve, padding, {\n  maximumAutomaticLabelDistance: Math.abs(labelGap),\n})',
  },
  U59802: {
    api: 'resolveBoardEmbedNativeFrame',
    zh: {
      title: '白板嵌入框架无效',
      why: '传给 resolveBoardEmbedNativeFrame 的对象缺少可用的变换矩阵或有效边界。',
      fix: '提供 6 个有限的矩阵分量，确保 left、top 有限且宽高为有限正数。',
    },
    en: {
      title: 'Invalid board embed frame',
      why: 'The transform, position or size is invalid.',
      fix: 'Supply six finite transform components, finite offsets and positive dimensions.',
    },
    checks: {
      zh: [
        '检查 object.transform.getMatrix() 的返回值，单位变换应为 [1, 0, 0, 1, 0, 0]。',
        '检查 object.getRealBound() 的 left、top、width 和 height，排除 NaN 与无穷值。',
        '等布局完成、宽高都大于 0 后再截取嵌入内容。',
      ],
      en: [
        'Inspect object.transform.getMatrix(). An identity transform is [1, 0, 0, 1, 0, 0].',
        'Check left, top, width and height from object.getRealBound() for NaN or infinity.',
        'Capture the embed after layout produces a positive width and height.',
      ],
    },
  },
  U61301: {
    api: 'mergeShapeContours',
    zh: {
      title: '主操作数索引越界',
      why: 'mergeShapeContours 的 primaryIndex 不是有效的操作数下标。',
      fix: '传入从 0 开始且小于 operands.length 的整数。',
    },
    en: {
      title: 'Primary shape index is out of bounds',
      why: 'The primary index does not identify an operand.',
      fix: 'Choose an integer from zero through operands.length minus one.',
    },
    before: "const primary = shapes.indexOf(selectedShape)\nmergeShapeContours(shapes, 'subtract', primary)",
    after:
      "const primary = shapes.indexOf(selectedShape)\nif (primary >= 0) {\n  mergeShapeContours(shapes, 'subtract', primary)\n}",
  },
  U61302: {
    api: 'mergeShapeContours',
    zh: {
      title: '轮廓填充规则无效',
      why: '合并轮廓时，操作数指定了不支持的 fillRule。',
      fix: '省略 fillRule，或使用 evenodd、nonzero。',
    },
    en: {
      title: 'Unsupported contour fill rule',
      why: 'The operand specifies an unknown winding rule.',
      fix: 'Use evenodd, nonzero or omit fillRule.',
    },
    before: "mergeShapeContours([{ ...a, fillRule: 'even-odd' }, b], 'union')",
    after: "mergeShapeContours([{ ...a, fillRule: 'evenodd' }, b], 'union')",
  },
  U61303: {
    api: 'mergeShapeContours',
    zh: {
      title: '合并轮廓坐标无效',
      why: '合并轮廓时，坐标必须是有限数。读取带 px 的 CSS 坐标时，Number 会把 12px 这样的字符串转成 NaN。',
      fix: '逐个检查 contours 中的点，确保 x 和 y 均为有限数值。',
    },
    en: {
      title: 'Non-finite merge point',
      why: 'Contour coordinates must be finite. Number converts a CSS length such as 12px to NaN.',
      fix: 'Check every point in each contour before merging.',
    },
    before:
      "const ring = vertices.map(point => ({\n  x: Number(point.x), y: Number(point.y),\n}))\nmergeShapeContours([{ contours: [ring] }, b], 'union')",
    after:
      "const ring = vertices.map(point => ({\n  x: Number.parseFloat(point.x), y: Number.parseFloat(point.y),\n}))\nmergeShapeContours([{ contours: [ring] }, b], 'union')",
  },
  U61304: {
    api: 'mergeShapeContours',
    zh: {
      title: '轮廓合并跨度过大',
      why: '合并输入在水平或垂直方向的跨度非有限或超过 10¹²。',
      fix: '检查坐标单位，按同一比例缩放所有操作数，使两个方向的跨度均不超过 10¹²。',
    },
    en: {
      title: 'Contour span exceeds the merge limit',
      why: 'The combined width or height is non-finite or exceeds 10¹².',
      fix: 'Check the coordinate units and rescale all operands uniformly.',
    },
    checks: {
      zh: [
        '对所有输入轮廓一起计算 x 和 y 的最大值与最小值。',
        '用 maxX − minX 和 maxY − minY 检查两个方向的跨度。仅把坐标原点移到 0 不会改变跨度。',
        '统一坐标单位。例如跨度为 10¹³ 时，可将所有坐标除以 100，合并后再按相同比例还原。',
      ],
      en: [
        'Find the minimum and maximum x and y across all input contours.',
        'Check maxX − minX and maxY − minY. Moving the origin alone does not change either span.',
        'Use consistent units. For a span of 10¹³, divide all coordinates by 100 before merging and restore the scale afterwards.',
      ],
    },
  },
  U61305: {
    api: 'getShapeGeometryContours',
    zh: {
      title: '形状不支持填充轮廓',
      why: 'getShapeGeometryContours 收到连接线、线形、SmartArt 或 None，无法用于填充合并。',
      fix: '提取填充轮廓时选择矩形等闭合形状。连接线、SmartArt 和 None 无法直接提取这种轮廓。',
    },
    en: {
      title: 'Shape has no fillable contour',
      why: 'The selected shape cannot produce a closed fill area.',
      fix: 'Choose a closed shape such as a rectangle. Connectors, SmartArt and None cannot supply a fill contour.',
    },
    before: 'const type = ShapeTypeEnum.Line\ngetShapeGeometryContours(type, {}, 80, 60)',
    after: 'const type = ShapeTypeEnum.Rect\ngetShapeGeometryContours(type, {}, 80, 60)',
  },
  U61306: {
    api: 'getShapeGeometryContours',
    zh: {
      title: '轮廓尺寸或容差无效',
      why: '提取形状轮廓时，宽度、高度或采样容差不是有限正数。',
      fix: '宽度、高度和采样容差必须是有限正数。省略最后一个参数时，容差默认为 0.05。',
    },
    en: {
      title: 'Invalid contour dimensions or tolerance',
      why: 'Width, height or tolerance is non-positive or non-finite.',
      fix: 'Provide positive finite width, height and tolerance values. Omitting the last argument uses a tolerance of 0.05.',
    },
    before: 'const type = ShapeTypeEnum.Rect\ngetShapeGeometryContours(type, {}, 80, 60, 0)',
    after: 'const type = ShapeTypeEnum.Rect\ngetShapeGeometryContours(type, {}, 80, 60)',
  },
  U61307: {
    api: 'createMergedShapeGeometry',
    zh: {
      title: '轮廓环的顶点不足',
      why: 'createMergedShapeGeometry 收到了顶点不足三个的环。',
      fix: '每个环至少传入三个顶点，优先使用 mergeShapeContours 返回的完整轮廓。',
    },
    en: {
      title: 'Contour ring has too few vertices',
      why: 'A closed ring has fewer than three vertices.',
      fix: 'Use complete rings from the merge result.',
    },
    before: 'const points = stroke.points\ncreateMergedShapeGeometry([points])',
    after: 'const points = stroke.points\nif (points.length >= 3) {\n  createMergedShapeGeometry([points])\n}',
  },
  U61308: {
    api: 'createMergedShapeGeometry',
    zh: {
      title: '轮廓环坐标无效',
      why: '生成形状时，轮廓点的坐标必须是有限数。预览区域隐藏时高度可能为 0，用它作除数会产生无效坐标。',
      fix: '序列化前检查每个环的 x 和 y，确保都是有限数值。',
    },
    en: {
      title: 'Non-finite contour ring point',
      why: 'Every vertex needs finite coordinates. A hidden preview can have zero height, so scaling by its reciprocal produces invalid coordinates.',
      fix: 'Validate both coordinates before serializing the geometry.',
    },
    before:
      'const height = preview.clientHeight\nconst scale = 100 / height\nconst ring = vertices.map(({ x, y }) => ({ x, y: y * scale }))\ncreateMergedShapeGeometry([ring])',
    after:
      'const height = preview.clientHeight\nif (height > 0) {\n  const scale = 100 / height\n  const ring = vertices.map(({ x, y }) => ({ x, y: y * scale }))\n  createMergedShapeGeometry([ring])\n}',
  },
  U61309: {
    api: 'createMergedShapeGeometry',
    zh: {
      title: '合并后的轮廓无效',
      why: '传给 createMergedShapeGeometry 的轮廓为空、整体宽高无效或顶点总数超过 200000。',
      fix: '先检查合并结果是否为空，确保整体宽高为有限正数，并将总顶点数控制在 200000 以内。',
    },
    en: {
      title: 'Invalid merged contours',
      why: 'The result is empty, degenerate or too large.',
      fix: 'Require positive finite bounds and at most 200000 vertices in total.',
    },
    before:
      "const result = mergeShapeContours([a, b], 'intersect')\nconst rings = result.flatMap(part => part.contours)\ncreateMergedShapeGeometry(rings)",
    after:
      "const result = mergeShapeContours([a, b], 'intersect')\nconst rings = result.flatMap(part => part.contours)\nif (rings.length > 0) createMergedShapeGeometry(rings)",
  },
  U61310: {
    api: 'BasicShapeModel',
    zh: {
      title: '形状类型不受支持',
      why: '创建、修改或复制 ShapeModel 时，指定的 shapeType 没有对应的渲染模型。',
      fix: '使用当前引擎支持的形状类型，并提供与该类型匹配的 shapeData。',
    },
    en: {
      title: 'Unsupported shape type',
      why: 'The engine cannot construct the requested shape.',
      fix: 'Choose a supported shape type and matching shapeData.',
    },
    before: "new BasicShapeModel('rectangle', 'shape-1', {})",
    after: "new BasicShapeModel(ShapeTypeEnum.Rect, 'shape-1', {})",
  },
  U61311: {
    api: 'insertSmartArtNode',
    zh: {
      title: '新增节点不能自带子节点',
      why: 'insertSmartArtNode 收到的新节点已经携带子节点引用。',
      fix: '新节点的 childIds 使用空数组，插入后再建立父子关系。',
    },
    en: {
      title: 'Inserted SmartArt node already has children',
      why: 'The new node includes existing child IDs.',
      fix: 'Insert a leaf first and link its children afterward.',
    },
    before: "const copy = { ...parent, id: 'copy' }\ninsertSmartArtNode(data, { ...options, node: copy })",
    after: "const copy = { ...parent, id: 'copy', childIds: [] }\ninsertSmartArtNode(data, { ...options, node: copy })",
  },
  U61312: {
    api: 'parseSvgPathData',
    zh: {
      title: 'SVG 路径为空',
      why: '调用 parseSvgPathData 时没有提供非空字符串。',
      fix: '传入非空的 SVG 路径字符串，如 M0 0 L10 10。',
    },
    en: {
      title: 'SVG path data is empty',
      why: 'The parser requires a non-empty string.',
      fix: 'Supply valid SVG path commands.',
    },
    before: "const pathData = path.getAttribute('d') ?? ''\nparseSvgPathData(pathData)",
    after: "const pathData = path.getAttribute('d')?.trim()\nif (pathData) parseSvgPathData(pathData)",
  },
  U62301: {
    api: 'SlicerMemberIndex.getWindow',
    zh: {
      title: '切片器成员窗口无效',
      why: 'SlicerMemberIndex.getWindow 的 start 或 count 不是非负安全整数。',
      fix: '使用从 0 开始的安全整数，count 可以是 0。',
    },
    en: {
      title: 'Invalid slicer member window',
      why: 'The start or count is negative or not a safe integer.',
      fix: 'Use zero-based safe integers, allowing zero for count.',
    },
    before: 'const pageIndex = 0\nconst pageSize = 10\nindex.getWindow((pageIndex - 1) * pageSize, pageSize)',
    after: 'const pageIndex = 0\nconst pageSize = 10\nindex.getWindow(pageIndex * pageSize, pageSize)',
  },
  U62302: {
    api: 'computeSlicerLayout',
    zh: {
      title: '切片器布局参数无效',
      why: '传给 SlicerShape 的尺寸、行高或成员窗口参数不符合布局约定。',
      fix: '使用有限数值，宽高、总数和窗口起点不能为负，rowHeight 必须大于 0。',
    },
    en: {
      title: 'Invalid slicer layout',
      why: 'The dimensions, row height or member window are invalid.',
      fix: 'Use non-negative finite sizes and offsets with a positive row height.',
    },
    before: 'const rowHeight = row.clientHeight\ncomputeSlicerLayout({ ...input, rowHeight })',
    after: 'const rowHeight = row.clientHeight || 24\ncomputeSlicerLayout({ ...input, rowHeight })',
  },
  U62303: {
    api: 'buildTimelinePeriodWindow',
    zh: {
      title: '时间线日期或窗口参数无效',
      why: '时间线的日期超出了当前日期系统的范围、起止顺序有误，或窗口起点与数量无效。',
      fix: '按当前日期系统检查 minDate 和 maxDate，确保 0 ≤ minDate ≤ maxDate 且不超过支持的最大日期。start 和 count 也必须是非负有限数。',
    },
    en: {
      title: 'Invalid timeline dates or window',
      why: 'Dates are out of range or reversed, or the window start or count is invalid.',
      fix: 'Check that 0 ≤ minDate ≤ maxDate within the current date system. Supply finite nonnegative start and count values as well.',
    },
    before:
      'const [latest, earliest] = datesDescending\nbuildTimelinePeriodWindow({\n  ...options, minDate: latest, maxDate: earliest,\n})',
    after:
      'const [latest, earliest] = datesDescending\nbuildTimelinePeriodWindow({\n  ...options, minDate: earliest, maxDate: latest,\n})',
  },
  U62304: {
    api: 'ISlicerCanvasHost.getShapeProps',
    zh: {
      title: '时间线尺寸无效',
      why: '时间线宿主 getShapeProps 返回负数或非有限的宽高。',
      fix: '让 ISlicerCanvasHost.getShapeProps 返回有限且非负的 width 和 height。',
    },
    en: {
      title: 'Invalid timeline size',
      why: 'The host returned negative or non-finite dimensions.',
      fix: 'Return finite non-negative width and height.',
    },
    before: "const width = panel.clientWidth - 32\nnew TimelineShape('sales', { ...data, width, height: 40 })",
    after:
      "const width = panel.clientWidth - 32\nnew TimelineShape('sales', { ...data, width: Math.max(0, width), height: 40 })",
  },
  U62305: {
    api: 'compileSlicerSelection',
    zh: {
      title: '切片器选择条件无效',
      why: 'compileSlicerSelection 收到缺少合法 mode 的选择对象，或包含、排除模式缺少 values 数组。',
      fix: '使用 FilterSelectionMode 中的模式。Include 和 Exclude 需提供 values 数组，All 省略 values。',
    },
    en: {
      title: 'Invalid slicer selection',
      why: 'The selection mode and list of values are inconsistent.',
      fix: 'Supply a values array for Include or Exclude and omit it for All.',
    },
    before: 'const cities = [item]\ncompileSlicerSelection({\n  mode: FilterSelectionMode.Include, items: cities,\n})',
    after: 'const cities = [item]\ncompileSlicerSelection({\n  mode: FilterSelectionMode.Include, values: cities,\n})',
  },
  U62306: {
    api: 'compileTimelineRange',
    zh: {
      title: '时间线起止日期无效',
      why: 'compileTimelineRange 没有收到同时包含数值型 startDate 和 endDate 的范围对象。',
      fix: '用日期序列值提供两个端点，起点不要晚于终点。',
    },
    en: {
      title: 'Invalid timeline date range',
      why: 'The date serials are missing or reversed.',
      fix: 'Provide both endpoints with startDate no later than endDate.',
    },
    before: "const startDate = params.get('start')\ncompileTimelineRange({ startDate, endDate: 45690 })",
    after: "const startDate = Number(params.get('start'))\ncompileTimelineRange({ startDate, endDate: 45690 })",
  },
  U62307: {
    api: 'compileTimelineRange',
    zh: {
      title: '整日选项必须是布尔值',
      why: '时间线范围中的 useWholeDay 不是布尔值。',
      fix: '省略 useWholeDay，或传入 true 或 false。',
    },
    en: {
      title: 'Invalid whole-day option',
      why: 'The range has a non-boolean useWholeDay flag.',
      fix: 'Pass true or false or omit the flag.',
    },
    before:
      "const useWholeDay = params.get('wholeDay')\ncompileTimelineRange({ startDate: 45660, endDate: 45690, useWholeDay })",
    after:
      "const useWholeDay = params.get('wholeDay') === 'true'\ncompileTimelineRange({ startDate: 45660, endDate: 45690, useWholeDay })",
  },
  U62308: {
    api: 'compileTimelineCondition',
    zh: {
      title: '时间线日期条件无效',
      why: '时间线条件缺少支持的日期运算符，或 useWholeDay 类型不符。',
      fix: '使用 TimelineDateFilterOperator 中的运算符，useWholeDay 只接受布尔值或省略。',
    },
    en: {
      title: 'Invalid timeline date condition',
      why: 'The operator or whole-day flag is unsupported.',
      fix: 'Use a TimelineDateFilterOperator value. Omit useWholeDay or supply a boolean.',
    },
    before: "compileTimelineCondition({ operator: 'range', expected: [40, 42] })",
    after: 'compileTimelineCondition({\n  operator: TimelineDateFilterOperator.Between, expected: [40, 42],\n})',
  },
  U62309: {
    api: 'compileTimelineCondition',
    zh: {
      title: '时间线条件的比较值无效',
      why: '时间线条件的 expected 与运算符不匹配，包含非有限值或上下界颠倒。',
      fix: 'Between 和 NotBetween 需要两个按升序排列的有限数值，其他运算符使用单个有限数值。',
    },
    en: {
      title: 'Invalid timeline operands',
      why: 'The values do not match the operator or are out of order.',
      fix: 'Pass an ordered pair for Between or NotBetween and one finite number otherwise.',
    },
    before:
      'const [start, end] = draggedDates\ncompileTimelineCondition({\n  operator: TimelineDateFilterOperator.Between,\n  expected: [start, end],\n})',
    after:
      'const [start, end] = draggedDates\ncompileTimelineCondition({\n  operator: TimelineDateFilterOperator.Between,\n  expected: [Math.min(start, end), Math.max(start, end)],\n})',
  },
  U62801: {
    api: 'FShape.createCommentAsync',
    zh: {
      title: '当前宿主不支持形状批注',
      why: '在不支持形状批注的宿主上调用了 FShape 批注接口。',
      fix: '仅在表格、文档、演示文稿和白板形状上调用。对多维表格中的形状跳过该调用。',
    },
    en: {
      title: 'Shape comments are unavailable on this host',
      why: 'The shape belongs to a unit without shape comment support.',
      fix: 'Use shape comments on sheets, docs, slides or boards.',
    },
    before: 'await shape.createCommentAsync(content)',
    after:
      'const supported = [\n  UniverInstanceType.UNIVER_SHEET, UniverInstanceType.UNIVER_DOC,\n  UniverInstanceType.UNIVER_SLIDE, UniverInstanceType.UNIVER_BOARD,\n]\nif (supported.includes(hostType)) {\n  await shape.createCommentAsync(content)\n}',
  },
} satisfies DiagnosticGuides
