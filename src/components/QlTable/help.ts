/**
 **列表配置
  tableConfig: {
    btnSlot: btnSlot, // 顶部
    isCanFilter: true, // 是否可以筛选显示列
    isCanSelect: true, // 是否可以多选--默认无
    stripe: true, // 是否带斑马纹--默认无
    width: '100%', // 表格宽度设置--默认100%
    height: '400px', // 表格高度设置--默认auto
    isPage: true, // 是否显示页码--默认true
    total: 0, // 一共多少条数据--默认0
    pageNo: 1, // 当前页码--默认1
    pageSize: 20, // 每页多少条--默认20
  }
**/
/**
 **列表显示列
  tableColumn: [
    {
      fixed: true, // 是否固定列--默认false
      label: 'ID',
      prop: 'id',
      minWidth: '100', // 设置最小宽度
      width: '100', // 设置宽度
      sortable: true, // 设置是否可以排序--默认false
      resizable: true, // 设置是否可以拖动--默认false
      formatter: () => {}, // 格式化内容
      showOverflowTooltip: true, // 内容过长隐藏--默认false
      align: 'right', // 对齐方式--默认center
    },
  ]
**/
