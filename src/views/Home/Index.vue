<template>
  <el-row :gutter="20">
    <el-col :lg="6" :sm="8" :xs="24" class="mb-5 home-col">
      <el-card class="home-card">
        <el-skeleton :loading="loading" :rows="2" animated>
          <template #default>
            <p class="home-top-title">账户信息</p>
            <div class="home-top-main">
              <div class="left">
                <p class="home-top-num" style="height: 10px"></p>
                <ul>
                  <li>
                    <span>当前账号</span>
                    <span>{{ userStore.user.nickname }}</span>
                  </li>
                  <li>
                    <span>机构余额</span>
                    <span>{{ remainAmount }}</span>
                  </li>
                  <li>
                    <span>系统时间</span>
                    <span>{{ dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss') }}</span>
                  </li>
                </ul>
              </div>
              <img src="@/assets/imgs/home-ticon1.png" alt="icon" />
            </div>
          </template>
        </el-skeleton>
      </el-card>
    </el-col>
    <template v-if="'美联'.indexOf(userStore.roles) == -1">
      <el-col
        :lg="6"
        :sm="8"
        :xs="24"
        v-for="(item, index) of homeList"
        :key="index"
        class="mb-5 home-col"
      >
        <el-card class="home-card">
          <el-skeleton :loading="loading" :rows="2" animated>
            <template #default>
              <p class="home-top-title">{{ item.name }}</p>
              <div class="home-top-main">
                <div class="left">
                  <CountTo
                    :duration="2600"
                    :end-val="item.val"
                    :start-val="0"
                    :decimals="item.decimals ?? 0"
                    class="home-top-num"
                  />
                  <ul>
                    <li>
                      <span>{{ item.sub1Label }}</span>
                      <span>{{ item.val1 }}</span>
                    </li>
                    <li>
                      <span>{{ item.sub2Label }}</span>
                      <span>{{ item.val2 }}</span>
                    </li>
                  </ul>
                </div>
                <img :src="item.icon" alt="icon" v-if="item.icon" />
              </div>
            </template>
          </el-skeleton>
        </el-card>
      </el-col>
    </template>
    <!-- <el-col :lg="6" :sm="8" :xs="24" class="mb-5 home-col" v-else>
      <el-card class="home-card">
        <el-skeleton :loading="loading" :rows="2" animated>
          <template #default>
            <p class="home-top-title">{{ homeList[4].name }}</p>
            <div class="home-top-main">
              <div class="left">
                <CountTo
                  :duration="2600"
                  :end-val="homeList[4].val"
                  :start-val="0"
                  decimals="2"
                  class="home-top-num"
                />
                <ul>
                  <li>
                    <span>昨日新增</span>
                    <span>{{ homeList[4].val1 }}</span>
                  </li>
                  <li>
                    <span>本月新增</span>
                    <span>{{ homeList[4].val2 }}</span>
                  </li>
                </ul>
              </div>
              <img src="@/assets/imgs/home-ticon6.png" alt="icon" />
            </div>
          </template>
        </el-skeleton>
      </el-card>
    </el-col> -->
  </el-row>
  <el-row :gutter="20" v-if="'美联'.indexOf(userStore.roles) == -1">
    <el-col :lg="8" :xs="24">
      <el-card class="home-card">
        <div ref="echartsRef2" class="echarts mb-20px"></div>
      </el-card>
    </el-col>
    <el-col :lg="16" :xs="24">
      <el-card class="home-card">
        <div ref="echartsRef" class="echarts mb-20px"></div>
      </el-card>
    </el-col>
  </el-row>
</template>
<script lang="ts" setup>
import { getHomeData } from '@/api/system/home/index'
import * as DashboardApi from '@/api/mes/dashboard'
import { DeviceOutputDashboardApi } from '@/api/mes/device'
import { useUserStore } from '@/store/modules/user'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import homeTicon2 from '@/assets/imgs/home-ticon2.png'
import homeTicon3 from '@/assets/imgs/home-ticon3.png'
import homeTicon4 from '@/assets/imgs/home-ticon4.png'
import homeTicon5 from '@/assets/imgs/home-ticon5.png'
import homeTicon6 from '@/assets/imgs/home-ticon6.png'

defineOptions({ name: 'Home2' })

const { t } = useI18n()
const loading = ref(true)
const userStore = useUserStore()

const homeList: any = [
  {
    key: 'report',
    name: '今日报工条数',
    val: 0,
    decimals: 0,
    val1: 0,
    sub1Label: '今日良品',
    val2: 0,
    sub2Label: '今日不良',
    icon: homeTicon2
  },
  {
    key: 'deviceOnline',
    name: '设备在线数',
    val: 0,
    decimals: 0,
    val1: 0,
    sub1Label: '设备离线',
    val2: 0,
    sub2Label: '设备总数',
    icon: homeTicon3
  },
  {
    key: 'defectRate',
    name: '今日不良率(%)',
    val: 0,
    decimals: 2,
    val1: 0,
    sub1Label: '今日不良',
    val2: 0,
    sub2Label: '今日良品',
    icon: homeTicon4
  },
  {
    key: 'processingWorkOrder',
    name: '执行中工单',
    val: 0,
    decimals: 0,
    val1: 0,
    sub1Label: '工序任务数',
    val2: 0,
    sub2Label: '实时播报条数',
    icon: homeTicon5
  },
  {
    key: 'goodQty',
    name: '今日良品数',
    val: 0,
    decimals: 0,
    val1: 0,
    sub1Label: '今日不良',
    val2: 0,
    sub2Label: '不良率(%)',
    icon: homeTicon6
  }
]
const remainAmount: number = ref(0)

// 折线图
const echartsRef = ref()
let myChart: any = null
let [dataXY, dataX, dataY, dataPie]: any = [ref([{ coords: [] }]), ref([]), ref([]), ref([])]
// 饼图
const echartsRef2 = ref()
let myChart2: any = null

// 获取数据
const getData = async () => {
  const systemData = await getHomeData()

  const [dashHome, deviceBoard] = await Promise.all([
    DashboardApi.getDashboardHome({ taskTimeRange: 'today', taskIncludeNotStart: false }),
    DeviceOutputDashboardApi.getBoard({})
  ])

  const perf = dashHome?.performance || {}
  const todayReportCount = Number(perf.todayReportCount ?? 0)
  const todayGoodQty = Number(perf.todayGoodQty ?? 0)
  const todayDefectQty = Number(perf.todayDefectQty ?? 0)
  const defectRatePercent = Number(perf.todayDefectRatePercent ?? 0)
  const processingWorkOrderCount = Number(perf.processingWorkOrderCount ?? 0)

  const deviceList = Array.isArray(deviceBoard) ? deviceBoard : []
  const deviceTotalCount = deviceList.length
  const deviceOnlineCount = deviceList.filter((d) => Number(d?.onlineStatus) === 1).length
  const deviceOfflineCount = deviceTotalCount - deviceOnlineCount

  // 首页卡片（报工/设备等）
  homeList[0].val = todayReportCount
  homeList[0].val1 = todayGoodQty
  homeList[0].val2 = todayDefectQty

  homeList[1].val = deviceOnlineCount
  homeList[1].val1 = deviceOfflineCount
  homeList[1].val2 = deviceTotalCount

  homeList[2].val = defectRatePercent
  homeList[2].val1 = todayDefectQty
  homeList[2].val2 = todayGoodQty

  homeList[3].val = processingWorkOrderCount
  homeList[3].val1 = dashHome?.taskProgress?.length || 0
  homeList[3].val2 = dashHome?.realtimeBroadcast?.length || 0

  homeList[4].val = todayGoodQty
  homeList[4].val1 = todayDefectQty
  homeList[4].val2 = defectRatePercent

  // 下面保持原先的“机构余额 + 折线/饼图”逻辑不动
  remainAmount.value = systemData.remainAmount
  dataX.value = systemData.preAuditDateCountVOList.map((item) => item.date)
  dataY.value = systemData.preAuditDateCountVOList.map((item) => item.cumulativeCount)
  const arr = systemData.preAuditDateCountVOList.map((item) => [item.date, item.cumulativeCount])
  dataXY.value[0].coords = arr
  dataPie.value = [
    { name: '结算金额', value: systemData.refundAmount },
    { name: '附加费', value: systemData.surchargeAmount },
    { name: '价值抵扣', value: systemData.deduction }
  ]
}

// 折线图
const getLineChart = () => {
  if (echartsRef.value) {
    myChart = echarts.init(echartsRef.value)
    let option = {}
    const CubeLeft = echarts.graphic.extendShape({
      shape: {
        x: 0,
        y: 0
      },
      buildPath: function (ctx, shape) {
        const xAxisPoint = shape.xAxisPoint
        const c0 = [shape.x, shape.y]
        const c1 = [shape.x - 9, shape.y - 9]
        const c2 = [xAxisPoint[0] - 9, xAxisPoint[1] - 9]
        const c3 = [xAxisPoint[0], xAxisPoint[1]]
        ctx
          .moveTo(c0[0], c0[1])
          .lineTo(c1[0], c1[1])
          .lineTo(c2[0], c2[1])
          .lineTo(c3[0], c3[1])
          .closePath()
      }
    })
    const CubeRight = echarts.graphic.extendShape({
      shape: {
        x: 0,
        y: 0
      },
      buildPath: function (ctx, shape) {
        const xAxisPoint = shape.xAxisPoint
        const c1 = [shape.x, shape.y]
        const c2 = [xAxisPoint[0], xAxisPoint[1]]
        const c3 = [xAxisPoint[0] + 18, xAxisPoint[1] - 9]
        const c4 = [shape.x + 18, shape.y - 9]
        ctx
          .moveTo(c1[0], c1[1])
          .lineTo(c2[0], c2[1])
          .lineTo(c3[0], c3[1])
          .lineTo(c4[0], c4[1])
          .closePath()
      }
    })
    const CubeTop = echarts.graphic.extendShape({
      shape: {
        x: 0,
        y: 0
      },
      buildPath: function (ctx, shape) {
        const c1 = [shape.x, shape.y]
        const c2 = [shape.x + 18, shape.y - 9]
        const c3 = [shape.x + 9, shape.y - 18]
        const c4 = [shape.x - 9, shape.y - 9]
        ctx
          .moveTo(c1[0], c1[1])
          .lineTo(c2[0], c2[1])
          .lineTo(c3[0], c3[1])
          .lineTo(c4[0], c4[1])
          .closePath()
      }
    })
    echarts.graphic.registerShape('CubeLeft', CubeLeft)
    echarts.graphic.registerShape('CubeRight', CubeRight)
    echarts.graphic.registerShape('CubeTop', CubeTop)
    option = {
      // backgroundColor: '#010d3a',
      backgroundColor: 'white',
      title: {
        text: '最近30天认领保单数量',
        textAlign: 'center',
        top: 30,
        left: '50%',
        textStyle: {
          color: '#010d3a',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}认领保单总数: {c}'
      },
      grid: {
        left: 20,
        right: 40,
        bottom: 30,
        top: 120,
        containLabel: true
      },
      dataZoom: {
        start: 60,
        type: 'inside'
      },
      xAxis: {
        type: 'category',
        data: dataX.value,
        axisLine: {
          show: true,
          lineStyle: {
            color: '#010d3a'
          }
        },
        axisTick: {
          show: false,
          length: 9,
          alignWithLabel: true,
          lineStyle: {
            color: '#7DFFFD'
          }
        },
        axisLabel: {
          fontSize: 14,
          margin: 20
        }
      },
      yAxis: {
        type: 'value',
        max: function (value) {
          return value.max + 1
        },
        minInterval: 1,
        axisLine: {
          show: true,
          lineStyle: {
            color: '#010d3a'
          }
        },
        splitLine: {
          show: false
        },
        axisTick: {
          show: true
        },
        axisLabel: {
          fontSize: 14
        }
      },
      series: [
        {
          type: 'custom',
          renderItem: (params, api) => {
            const location = api.coord([api.value(0), api.value(1)])
            return {
              type: 'group',
              children: [
                {
                  type: 'CubeLeft',
                  shape: {
                    api,
                    xValue: api.value(0),
                    yValue: api.value(1),
                    x: location[0],
                    y: location[1],
                    xAxisPoint: api.coord([api.value(0), 0])
                  },
                  style: {
                    fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                      {
                        offset: 0,
                        color: '#1475ff'
                      },
                      {
                        offset: 1,
                        color: '#40cfff'
                      }
                    ])
                  }
                },
                {
                  type: 'CubeRight',
                  shape: {
                    api,
                    xValue: api.value(0),
                    yValue: api.value(1),
                    x: location[0],
                    y: location[1],
                    xAxisPoint: api.coord([api.value(0), 0])
                  },
                  style: {
                    fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                      {
                        offset: 0,
                        color: '#1475ff'
                      },
                      {
                        offset: 1,
                        color: '#40cfff'
                      }
                    ])
                  }
                },
                {
                  type: 'CubeTop',
                  shape: {
                    api,
                    xValue: api.value(0),
                    yValue: api.value(1),
                    x: location[0],
                    y: location[1],
                    xAxisPoint: api.coord([api.value(0), 0])
                  },
                  style: {
                    fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                      {
                        offset: 0,
                        color: '#1475ff'
                      },
                      {
                        offset: 1,
                        color: '#40cfff'
                      }
                    ])
                  }
                }
              ]
            }
          },
          data: dataY.value
        },
        {
          type: 'bar',
          label: {
            show: true,
            position: 'top',
            fontSize: 16,
            color: '#010d3a',
            offset: [4, -25]
          },
          itemStyle: {
            color: 'transparent'
          },
          data: dataY.value
        },
        {
          name: '总人数',
          type: 'line',
          showAllSymbol: true,
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: {
            color: '#fff',
            shadowColor: '#5ce0e2',
            shadowBlur: 20,
            borderColor: '#5ce0e2',
            borderWidth: 5
          },
          lineStyle: {
            width: 4,
            color: '#5ce0e2',
            shadowColor: 'rgba(25,163,223,.4)',
            shadowBlur: 10
          },
          emphasis: {
            scale: 1.5
          },
          data: dataY.value
          // areaStyle: {
          //   //区域填充样式
          //     //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
          //     color: new echarts.graphic.LinearGradient(
          //       0,
          //       0,
          //       0,
          //       1,
          //       [
          //         {
          //           offset: 0,
          //           color: 'rgba(25,163,223,.2)'
          //         },
          //         {
          //           offset: 1,
          //           color: 'rgba(25,163,223, 0)'
          //         }
          //       ],
          //       false
          //     )
          // }
        },
        {
          name: '滑行的光点',
          type: 'lines',
          coordinateSystem: 'cartesian2d',
          polyline: true,
          z: 999,
          effect: {
            show: true,
            trailLength: 0,
            period: 10,
            symbol: 'triangle',
            symbolSize: 20,
            color: '#5ce0e2'
          },
          lineStyle: {
            width: 1,
            opacity: 0,
            curveness: 0
          },
          data: dataXY.value
        }
      ]
    }
    myChart.setOption(option)
  }
}

// 饼图数据
const generateData = (totalNum, bigvalue, smallvalue, color) => {
  let dataArr: any = []
  for (var i = 0; i < totalNum; i++) {
    if (i % 2 === 0) {
      dataArr.push({
        name: (i + 1).toString(),
        value: bigvalue,
        itemStyle: {
          color: color,
          borderWidth: 0
        }
      })
    } else {
      dataArr.push({
        name: (i + 1).toString(),
        value: smallvalue,
        itemStyle: {
          color: 'rgb(0,0,0,0)',
          borderWidth: 0
        }
      })
    }
  }
  return dataArr
}

// 饼图
const getPieChart = () => {
  if (echartsRef2.value) {
    myChart2 = echarts.init(echartsRef2.value)
    let option = {}
    let threeData = generateData(6, 40, 5, 'rgb(12,65,144)')

    let startAngle = 50 // 初始旋转角度
    option = {
      backgroundColor: 'white',
      title: {
        text: '金额合计',
        x: 'center',
        y: '46%',
        textStyle: {
          fontSize: 26,
          color: '#0e1438'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b} : {c}'
      },
      series: [
        {
          type: 'pie',
          radius: ['100', '140'],
          center: ['50%', '50%'],
          color: ['rgb(39,93,254)', 'rgb(1,155,255)', 'rgb(254,130,8)'],
          itemStyle: {
            borderWidth: 5,
            borderColor: 'white'
          },
          data: dataPie.value,
          labelLine: {
            show: true,
            length: 30,
            length2: 15,
            lineStyle: {
              color: '#0e1438',
              width: 2,
              type: 'dashed'
            }
          },
          label: {
            formatter: '{b|{b}}\n{hr|}',
            rich: {
              b: {
                fontSize: 16,
                color: '#0e1438',
                align: 'left',
                padding: [-20, 0, 0, 0]
              },
              hr: {
                borderColor: '#0e1438',
                width: '100%',
                borderWidth: 2,
                borderType: 'dashed',
                height: 0
              }
            }
          }
        },
        {
          type: 'pie',
          name: '旋转圆',
          zlevel: 20,
          silent: true,
          radius: ['39%', '37%'],
          startAngle: startAngle,
          data: threeData,
          label: {
            show: false
          },
          labelLine: {
            show: false
          }
        }
      ]
    }
    myChart2.setOption(option)
  }
}

// 调整图表大小
const resizeChart = () => {
  if (myChart) {
    myChart.resize()
  }
  if (myChart2) {
    myChart2.resize()
  }
}

onMounted(async () => {
  await getData()
  setTimeout(async () => {
    await getLineChart()
    await getPieChart()
  }, 1000)
  window.addEventListener('resize', resizeChart)
  resizeChart()
  loading.value = false
})
onBeforeUnmount(() => {
  if (myChart) {
    myChart.dispose()
  }
  if (myChart2) {
    myChart2.dispose()
  }
  window.removeEventListener('resize', resizeChart)
})
</script>

<style lang="scss" scoped>
.home-top-title {
  font-size: 16px;
  font-weight: bold;
}
.home-top-main {
  margin-top: 10px;
  height: 80px;
  overflow: hidden;
  display: flex;
  justify-content: space-between;
  ul,
  li {
    list-style: none;
  }
  .left {
    width: calc(100% - 100px);
    ul {
      margin-top: 5px;
      li {
        display: flex;
        justify-content: space-between;
        line-height: 1.5;
        span:last-child {
          text-align: right;
        }
      }
    }
  }
  img {
    width: 80px;
    height: 80px;
  }
  .home-top-num {
    height: 30px;
    font-size: 30px;
  }
}
.echarts {
  width: 100%;
  height: 500px;
}
.home-card {
  cursor: pointer;
  border-radius: 10px;
  &:hover {
    color: white;
  }
}
.home-col {
  &:nth-child(1) .home-card:hover {
    background-color: #838dfe;
  }
  &:nth-child(2) .home-card:hover {
    background-color: #ff6a41;
  }
  &:nth-child(3) .home-card:hover {
    background-color: #56d37a;
  }
  &:nth-child(4) .home-card:hover {
    background-color: #3895fb;
  }
  &:nth-child(5) .home-card:hover {
    background-color: #3895fb;
  }
  &:nth-child(6) .home-card:hover {
    background-color: #56d37a;
  }
  &:nth-child(7) .home-card:hover {
    background-color: #ff6a41;
  }
  &:nth-child(8) .home-card:hover {
    background-color: #838dfe;
  }
}
</style>
