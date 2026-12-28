"use strict";

const I18N_PORTS_ZH = {
  Quanzhou: "泉州港",
  Guangzhou: "广州港",
  Ningbo: "宁波港",
  Yangzhou: "扬州港",
  Hangzhou: "杭州港",
};

const I18N_PORTS_SHORT_ZH = {
  Quanzhou: "泉州",
  Guangzhou: "广州",
  Ningbo: "宁波",
  Yangzhou: "扬州",
  Hangzhou: "杭州",
};

const I18N_GOODS_ZH = {
  "Hemp Cloth": "麻布",
  Silk: "丝绸",
  "Tea Leaves": "茶叶",
  "Hemp Garb": "麻衣",
  "Cloth Tunic": "布衣",
  "Fine Brocade": "锦缎",
  "Scented Sachet": "香囊",
};

const I18N_CAPTAINS_ZH = {
  fleet_commander: {
    name: "舰队提督",
    title: "海战谋士",
    desc: "开局拥有旗舰1级、110金币，以及使所有订单基础声望提高15%的六分铜仪。",
  },
  silk_guildmaster: {
    name: "丝行会首",
    title: "匠人恩主",
    desc: "开局拥有85金币、额外丝绸、1名已雇纺织女工，以及可令工匠制作1件成品即晋升熟练的苏州织机。",
  },
  shadow_corsair: {
    name: "暗影海盗",
    title: "黑潮劫客",
    desc: "开局拥有135金币与暗账秘录，使订单金币提高10%且每笔订单有25%几率免除增值税。",
  },
  harbor_oracle: {
    name: "港口先知",
    title: "牙行智囊",
    desc: "开局拥有95金币、牙行密语仅需2金币、每回合免费获得1条牙行密语，以及翡翠算盘。",
  },
  imperial_envoy: {
    name: "钦差特使",
    title: "朝廷使节",
    desc: "开局拥有105金币、所有订单基础声望提高10%，以及强化茶叶与香囊订单的青瓷茶壶。",
  },
  grand_navigator: {
    name: "大航海家",
    title: "远洋宗师",
    desc: "开局拥有旗舰1级、120金币、每回合免费刷新货物市场与福缘各一次的象牙骰子，以及风暴提灯。",
  },
};

const I18N_SHIPS_ZH = {
  merchant_junk: {
    name: "商贾福船",
    effectLabel: "均衡",
    desc: "稳健可靠的木质商船，标准船只维护费为15金币，货舱运载均衡。",
  },
  swift_clipper: {
    name: "疾风快船",
    effectLabel: "运费减免3金",
    desc: "流线型雪松帆索使每笔订单额外减免3金币运费，计入模块与航道效果前基础运费最低为4金币。",
  },
  treasure_carrack: {
    name: "宝船巨舰",
    effectLabel: "额外槽位与10%金币",
    desc: "鎏金货舱在任意旗舰等级均额外提供1个模块槽位，并使所有订单金币提高10%。",
  },
  dragon_warship: {
    name: "御龙战舰",
    effectLabel: "抗风暴、15%声望、维护费+3金",
    desc: "铁甲官船在海天风暴奇遇中免受货损并获得12声望、订单基础声望提高15%、强闯海盗封锁必胜，且船只维护费增加3金币。",
  },
};

const I18N_LANES_ZH = {
  tradewind: {
    name: "顺风商道",
    tag: "稳健",
    riskLabel: "45%奇遇概率",
    desc: "海况平稳，价格与报酬维持标准，海上奇遇概率为所有航道最低。",
    pros: ["市场价格与订单报酬保持标准", "海域平稳，海上奇遇概率最低（45%）"],
    cons: [],
  },
  monsoon: {
    name: "季风捷径",
    tag: "迅捷",
    riskLabel: "85%奇遇概率",
    desc: "本回合运费减半且订单金币提高5%，但海上奇遇极易触发。",
    pros: ["每笔订单运费减半", "完成订单额外获得5%金币"],
    cons: ["外海风急浪高，奇遇概率较高（85%）"],
  },
  imperial: {
    name: "御赐护航",
    tag: "威望",
    riskLabel: "55%奇遇概率",
    desc: "订单基础声望提高20%，每次在货物市场购货须缴3金币御税，巡航海域奇遇略多于顺风商道。",
    pros: ["每笔订单基础声望提高20%"],
    cons: ["每次市场购货额外征收3金御税", "巡逻海域，奇遇概率为55%"],
  },
  black_tide: {
    name: "走私秘湾",
    tag: "凶险",
    riskLabel: "80%奇遇概率",
    desc: "订单报酬提高20%，市场更常出现成品货物，但海峡风波诡谲。",
    pros: ["所有港口订单金币提高20%", "货物市场更常刷新成品货批"],
    cons: ["海峡暗流汹涌，奇遇概率较高（80%）"],
  },
};

const I18N_BOONS_ZH = {
  silk_wind: {
    name: "丝路顺风",
    gain: "含丝绸、布衣、锦缎或香囊的订单运费减半",
    focus: "适合交付丝绸类订单",
    desc: "本回合含丝绸、布衣、锦缎或香囊的订单运费减半。",
  },
  favorable_tides: {
    name: "顺风顺水",
    gain: "每笔订单基础运费降低4金（最低4金）",
    focus: "所有订单稳定省费",
    desc: "本回合每笔订单基础运费降低4金币，最低4金币。",
  },
  merchant_charm: {
    name: "商贾魅力",
    gain: "货物市场所有货批享15%优惠",
    focus: "适合大量采购货批",
    desc: "本回合货批价格降低15%，该优惠先于麻布专营的定额减免与御税计算。",
  },
  artisan_inspiration: {
    name: "匠人灵感",
    gain: "每名被指派任务的工匠多产出1件",
    focus: "需先雇佣工匠",
    desc: "本回合所有被指派任务的工匠多产出1件。",
  },
  emergency_loan: {
    name: "应急贷款",
    gain: "立即获得40金币，无需偿还",
    focus: "免还本金，前期扩张利器",
    desc: "立即获得40金币。",
  },
  tax_shelter: {
    name: "减税敕令",
    gain: "基础所得税率由10%降至5%",
    focus: "适合高利润回合",
    desc: "本回合基础所得税率降至5%。",
  },
  hemp_monopoly: {
    name: "麻布专营",
    gain: "每份麻布采购价降低2金",
    focus: "适合囤积麻布或织布",
    desc: "本回合麻布采购单价降低2金币。",
  },
  master_apprentice: {
    name: "学徒传承",
    gain: "所有工匠工资与遣散费减半",
    focus: "适合管理已雇工匠",
    desc: "本回合所有工匠的工资与遣散费减半。",
  },
  golden_manifest: {
    name: "金印货单",
    gain: "每笔订单额外获得15%金币与10声望",
    focus: "全港通用的强力增益",
    desc: "本回合每笔订单额外获得15%金币与10声望。",
  },
};

const I18N_MODULES_ZH = {
  smugglers_hold: {
    name: "走私暗舱",
    gain: "货物市场购货花费降低15%",
    tradeoff: "所得税税额提高20%",
    desc: "货批价格降低15%，随后再加征御税。所得税税额提高20%。",
  },
  bulk_hauler: {
    name: "散货索具",
    gain: "每件货物运费降低1金",
    tradeoff: "旗舰升级费用增加15金",
    desc: "每件货物运费在4金币保底之后降低1金币；旗舰升级费用增加15金币。",
  },
  artisans_workshop: {
    name: "匠人工坊",
    gain: "工匠每次制作多产出1件",
    tradeoff: "工资提高20%",
    desc: "工匠每次制作多产出1件，工资提高20%（向下取整）。",
  },
  tax_evasion: {
    name: "隐秘账册",
    gain: "增值税与所得税各减半",
    tradeoff: "每笔订单有15%稽查风险，罚款最高20金",
    desc: "增值税与所得税各减半（向下取整）。每笔完成交付的订单有15%概率遭稽查，罚款最高20金币。",
  },
  silk_monopoly: {
    name: "丝绸专营",
    gain: "含丝绸、布衣、锦缎或香囊的订单免运费且金币提高20%",
    tradeoff: null,
    desc: "含丝绸、布衣、锦缎或香囊的订单即使招致藤壶覆底也免运费，且报酬金币提高20%。",
  },
  brokers_network: {
    name: "牙行网络",
    gain: "牙行密语仅需2金，每次最多揭示2条线索",
    tradeoff: null,
    desc: "每次购买牙行密语花费2金币并最多揭示2条线索。",
  },
  salvage_crane: {
    name: "打捞吊杆",
    gain: "订单完成时有30%几率退还运费",
    tradeoff: null,
    desc: "订单完成时有30%几率退还运费。",
  },
  overdrive_engine: {
    name: "超载引擎",
    gain: "每笔订单运费降低5金",
    tradeoff: "船只维护费提高10金",
    desc: "每笔订单运费在4金币保底之后降低5金币；船只维护费提高10金币。",
  },
};

const I18N_RELICS_ZH = {
  brass_sextant: {
    name: "六分铜仪",
    desc: "所有已完成订单的基础声望额外提高15%。",
  },
  loom_of_suzhou: {
    name: "苏州织机",
    desc: "工匠仅需制作1件成品即可晋升为熟练。",
  },
  shadow_ledger: {
    name: "暗账秘录",
    desc: "订单金币提高10%，且每笔订单有25%几率免除增值税。",
  },
  jade_abacus: {
    name: "翡翠算盘",
    desc: "每完成一笔贸易订单立即获得4金币。",
  },
  golden_anchor: {
    name: "鎏金船锚",
    desc: "船只维护费降低4金币，最低降至5金币。",
  },
  porcelain_teapot: {
    name: "青瓷茶壶",
    desc: "包含茶叶或香囊的订单提供25%额外金币。",
  },
  lucky_dice: {
    name: "象牙骰子",
    desc: "每回合首次刷新货物市场与首次刷新福缘均免费。",
  },
  storm_lantern: {
    name: "风暴提灯",
    desc: "遭遇海天风暴选择硬扛时，可保护货物不受损失并获得12声望。",
  },
};

const I18N_BANES_ZH = {
  barnacle_hull: {
    name: "藤壶覆底",
    desc: "每笔订单运费增加3金币，可在船坞花费20金币清除；若订单含丝绸类货物，丝绸专营仍会使运费降为0金。",
  },
  customs_scrutiny: {
    name: "关务稽核",
    desc: "所得税率额外增加5个百分点，可在船坞花费20金币清除。",
  },
};

const I18N_EVENTS_ZH = {
  floating_wreck: {
    title: "商船残骸",
    text: "瞭望手在薄雾中发现几块浮木与密封木箱，正随碎裂船身缓缓漂荡。",
    choices: [
      {
        label: "打捞残骸货舱",
        detail: "获得2份丝绸与2份茶叶，有较小几率招致藤壶覆底",
        tags: [
          { tone: "gain", text: "+2丝绸、+2茶叶" },
          { tone: "risk", text: "35%藤壶覆底（运费+3金）" },
        ],
      },
      {
        label: "搭救落难学徒",
        detail: "免费招募1名纺织女工加入工坊",
        tags: [
          { tone: "gain", text: "+1名纺织女工" },
          { tone: "cost", text: "每回合基础工资+8金" },
        ],
      },
      {
        label: "搜寻船长室",
        detail: "获得24金币",
        tags: [
          { tone: "gain", text: "+24金" },
          { tone: "safe", text: "无风险" },
        ],
      },
    ],
  },
  wandering_antiquarian: {
    title: "古玩行商",
    text: "一位蒙面古董商登船拜访，愿以珍藏的前朝航海遗物相赠换取酬劳。",
    choices: [
      {
        label: "出价28金购入遗物",
        detail: "随机获得1件未拥有的遗物，若已集齐则改获35声望",
        tags: [
          { tone: "cost", text: "-28金" },
          { tone: "gain", text: "+1件永久遗物" },
        ],
      },
      {
        label: "以3份丝绸换取遗物",
        detail: "消耗3份丝绸换取1件未拥有的遗物，若已集齐则改获35声望",
        tags: [
          { tone: "cost", text: "-3丝绸" },
          { tone: "gain", text: "+1件永久遗物" },
        ],
      },
      {
        label: "婉言谢绝",
        detail: "准点启航，获得8声望",
        tags: [
          { tone: "gain", text: "+8声望" },
          { tone: "safe", text: "无消耗" },
        ],
      },
    ],
  },
  pirate_toll: {
    title: "海盗封锁",
    text: "数艘快船横亘前方海峡，高声索要买路财方肯放行。",
    choices: [
      {
        label: "缴纳18金买路钱",
        detail: "平安通行，货物毫无损失",
        tags: [
          { tone: "cost", text: "-18金" },
          { tone: "safe", text: "稳妥通行" },
        ],
      },
      {
        label: "交出2份麻布与1份茶叶",
        detail: "保住现有金币",
        tags: [
          { tone: "cost", text: "-2份麻布、-1份茶叶" },
          { tone: "safe", text: "保全金币" },
        ],
      },
      {
        label: "满帆强闯封锁",
        detail: "御龙战舰必然成功；否则60%几率获20声望，40%几率损失至多25金币",
        tags: [
          { tone: "gain", text: "60%+20声望" },
          { tone: "risk", text: "40%损失至多25金" },
        ],
      },
    ],
  },
  sudden_squall: {
    title: "海天风暴",
    text: "乌云席卷东海，巨浪接连拍打船首，风暴已近在咫尺。",
    choices: [
      {
        label: "迎浪硬扛风暴",
        detail:
          "拥有风暴提灯或御龙战舰可获12声望；否则若舱中有原料，随机损失1份原料",
        tags: [
          { tone: "risk", text: "若携带原料则损失1份" },
          { tone: "safe", text: "抗风暴装备得+12声望" },
        ],
      },
      {
        label: "花12金雇佣领航员",
        detail: "免受货损并获得10声望",
        tags: [
          { tone: "cost", text: "-12金" },
          { tone: "gain", text: "+10声望" },
          { tone: "safe", text: "无货损" },
        ],
      },
    ],
  },
  guild_auction: {
    title: "行会秘拍",
    text: "港口耆老邀约诸位船长竞拍官仓流出的珍稀货箱。",
    choices: [
      {
        label: "出价20金竞拍盲箱",
        detail: "随机获得1件成品，有较小几率招致关务稽核",
        tags: [
          { tone: "cost", text: "-20金" },
          { tone: "gain", text: "+1件成品" },
          { tone: "risk", text: "30%关务稽核（税率+5个百分点）" },
        ],
      },
      {
        label: "交换海图情报",
        detail: "为港口订单阶段揭示1笔保底订单",
        tags: [
          { tone: "gain", text: "+1笔保底订单" },
          { tone: "safe", text: "免费" },
        ],
      },
      {
        label: "婉拒拍卖会",
        detail: "空手离开，径直前往港口订单",
        tags: [{ tone: "safe", text: "无消耗无风险" }],
      },
    ],
  },
};

const I18N_ACHIEVEMENTS_ZH = {
  first_win: {
    name: "沧海舵主",
    desc: "在不破产的情况下完成全部8个回合。",
  },
  tycoon_300: {
    name: "丝路传奇",
    desc: "以至少300声望完成全部8个回合。",
  },
  rich_250: {
    name: "黄金舰队",
    desc: "任意时刻持有250金币或以上。",
  },
  relic_3: {
    name: "遗物猎手",
    desc: "单局内集齐3件或以上遗物。",
  },
  full_rig: {
    name: "造船宗师",
    desc: "将旗舰升级至3级。",
  },
  artisan_guild: {
    name: "工坊巨贾",
    desc: "同时雇佣3名或以上工匠。",
  },
};

const I18N_GLOSSARY_ZH = {
  artisans: {
    term: "工匠（工资、熟练、遣散费）",
    short: "负责为下一回合制作成品的可选工坊人手。",
    body: "共有三类工匠：纺织女工（工资8金）、纺织大师（12金）与香囊匠人（20金）。指派任务时原料会立即扣除，成品在港口订单之后的进港结算时入舱。所有已雇工匠即使空闲也会在进港时领取工资。解雇空闲工匠需支付1回合工资作为遣散费。制作2件成品（持有苏州织机仅需1件）后晋升为熟练，基础产出翻倍。",
  },
  bankruptcy: {
    term: "破产",
    short: "进港结算时金币不足以支付维护开支。",
    body: "若进港时金币不足以支付工匠工资（且至少余留1金）或船只维护费，舰队即告破产。单人航行会立即结束但保留经验与船长阶位；多人联机中可先请其他船长代付或借出金币；破产后可留下观战或退出对局。",
  },
  loan: {
    term: "代付与借款",
    short: "多人联机中船长之间的金币互助。",
    body: "付款时金币不足，可点击底栏的求助按钮，向同局船长发送求助消息。其他船长可选择代付（无需偿还）或借出（不计利息）。借款可随时在船队排行中归还，余款会在对局结束时于所得税之后自动扣还，金币不足者将宣告破产。任一方中途破产或离场，借款即作废。互助金币不计入回合收支，也不增加声望。",
  },
  rumor: {
    term: "牙行密语",
    short: "付费提前获知一笔保底港口订单的线索。",
    body: "在货物市场花费5金购买（港口先知或牙行网络仅需2金）。每条密语都会揭示本回合必然出现的港口与需求货物线索，助你精准备货。",
  },
  rank: {
    term: "船长阶位与经验",
    short: "跨局永久保留的账号成长体系。",
    body: "单人航行每交付1笔订单得15经验、精英订单得35经验、每通过1回合得25经验，胜利另得100 + floor(声望 / 5)经验；破产时得 max(15, 15乘以已通过回合数 + floor(声望 / 10))经验。多人联机在结算时一次性发放经验：破产20、落败45、平局65、获胜95，另加 floor(声望 / 8)与每通过1回合25经验。提升船长阶位可永久解锁更多船长身份与旗舰。",
  },
  crafted: {
    term: "成品",
    short: "麻衣、布衣、锦缎与香囊。",
    body: "高价值商品，可在货物市场直接购入或由工匠用原料制作。普通成品订单需按预估利润缴纳5%增值税，精英订单则免征增值税。",
  },
  elite: {
    term: "精英订单",
    short: "第3、5、7、8回合出现的高回报订单。",
    body: "需交付2至3份同一种原料与1份成品。奖励25点额外声望与1件永久遗物（若已集齐全部8件遗物则改为35点额外声望），且免征增值税。",
  },
  freight: {
    term: "运费",
    short: "交付每笔港口订单时扣除的运输费用。",
    body: "基础运费为每件货物2金。先减去保底前减免：每级旗舰5金、疾风快船3金，顺风顺水生效时再加4金，最低降至4金；随后散货索具按件数每件再减1金、超载引擎再减5金（最低均降至0金），再乘航道与丝路顺风倍率（向下取整）。之后藤壶覆底加3金；若订单含丝绸类货物，丝绸专营将运费降为0金。",
  },
  gold: {
    term: "金币（金）",
    short: "维持舰队运转的流通货币。",
    body: "用于购买货批、牙行密语、刷新选项、旗舰升级、清除厄运、支付维护开支与所得税。在多人联机同声望时，金币也是平局决胜依据。",
  },
  hull: {
    term: "旗舰等级",
    short: "从0级至3级的永久旗舰强化阶位。",
    body: "在船坞依次花费15金、25金、40金升级（装备散货索具后每次加15金）。每升1级可永久减免5金运费（最低4金）并解锁1个永久模块槽位。",
  },
  tax: {
    term: "所得税",
    short: "离开船坞时按回合净利润征收10%。",
    body: "离开船坞进入下一回合时，按“回合收入减去回合支出”的10%征收。收入包括订单报酬、翡翠算盘金币、应急贷款福缘金币与奇遇收益；支出包括增值税、运费、货批、货物市场与福缘刷新、牙行密语、工资、遣散费、维护费、升级、清除厄运、奇遇损失与稽查罚款；打捞吊杆退还的运费会冲减支出。若支出高于收入则税额为0金。所得税至多扣除现有金币，绝不会导致破产。",
  },
  keep: {
    term: "保留（市场货批）",
    short: "锁定1份未购货批留待下一回合购买。",
    body: "在货物市场点击“保留”可将当前未购买的货批锁定，下一回合开启货物市场时该货批会固定出现在第1栏位。",
  },
  bane: {
    term: "海上厄运",
    short: "高风险奇遇留下的持续负面状态。",
    body: "会跨回合持续生效，直到在船坞每项花费20金清除。藤壶覆底令每笔订单运费加3金，丝绸专营仍会使含丝绸类货物的订单免运费；关务稽核令所得税率提高5个百分点。",
  },
  encounter: {
    term: "海上奇遇",
    short: "备货与港口订单之间触发的外海事件。",
    body: "按所选航道的奇遇概率（45%至85%）触发。每个选项均标明花费、收益、风险与稳妥标签，并在抉择后展示结果摘要再进入港口订单。",
  },
  bay: {
    term: "模块槽位",
    short: "用来安装1件船舶模块的永久槽位。",
    body: "旗舰每提升1级即解锁1个模块槽位（宝船巨舰在任意等级额外多1个槽位，最多4个）。向空槽位抽取或替换模块始终免费。",
  },
  net_gold: {
    term: "净收益",
    short: "交付一笔港口订单后立即到手的金币净额。",
    body: "等于订单报酬减去运费与增值税，再加翡翠算盘（+4金）与打捞吊杆退还的运费，并扣除隐秘账册的稽查罚款。绿色代表交付盈利，红色代表运费、税费与罚款高于报酬。",
  },
  raw: {
    term: "原料",
    short: "麻布、丝绸与茶叶。",
    body: "五大商港流通的基础商品，既可用于交付免增值税的原料订单，也是工坊工匠制作成品的原材料。",
  },
  relic: {
    term: "遗物",
    short: "无任何副作用的永久被动宝物。",
    body: "不占用模块槽位且整局永久生效。可通过船长身份初始携带、精英订单、第4回合里程碑以及古玩行商奇遇获得。",
  },
  reputation: {
    term: "声望",
    short: "决定8回合最终胜负的核心得分。",
    body: "通过交付港口订单与部分海上奇遇获得。声望最高者赢得多人对局，并决定单人完赛称号评级。",
  },
  reroll: {
    term: "刷新",
    short: "更换当前一批待选项目。",
    body: "刷新福缘需5金，刷新货物市场需6金（持有象牙骰子每回合各免首次），船坞每次进港可免费刷新一次模块。",
  },
  safe: {
    term: "结余与缺口",
    short: "扣除即将到来账单后的安全金币缓冲。",
    body: "进港前，“结余”表示覆盖维护开支后仍可放心花销的金币；进入船坞后，则反映扣除预估所得税后的余留金币。",
  },
  lane: {
    term: "航道与御税",
    short: "仅在当前回合生效的路线规则。",
    body: "每回合起始择一启航，决定本回合运费倍率、订单金币或声望加成及海上奇遇概率。选择御赐护航时，每次在货物市场购货须缴3金御税。",
  },
  maintenance: {
    term: "船只维护费",
    short: "每次进港结算必须缴纳的固定船费。",
    body: "基础维护费为每回合15金（御龙战舰加3金，超载引擎加10金，鎏金船锚减4金且最低降至5金）。",
  },
  module: {
    term: "船舶模块与税务稽查",
    short: "装入模块槽位的免费永久强化部件。",
    body: "槽位解锁后可在船坞以0金免费抽取或替换。多数模块兼有强力增益与代价。隐秘账册虽使税费减半，但每笔订单有15%税务稽查风险，最高罚没20金。",
  },
  surge: {
    term: "热销（+25%）",
    short: "本回合需求最旺的港口与货物。",
    body: "每回合随机指定1座热销港口与1种热销货物，匹配其中任一项的港口订单均可获得25%额外金币。",
  },
  upkeep: {
    term: "维护开支",
    short: "进港时须支付的工匠工资与船只维护费总和。",
    body: "每回合结束时的硬性开支。进港时自动扣除工匠工资，随后确认缴纳船只维护费方可进入船坞。",
  },
  vat: {
    term: "增值税",
    short: "对普通成品订单预估利润征收的5%税费。",
    body: "仅针对普通成品订单，按“售价减去平均原料成本与标准工匠基础工资”的5%计征。原料订单与精英订单均免征增值税。",
  },
  voyage: {
    term: "回合",
    short: "包含4个阶段的一整轮贸易（每局共8个回合）。",
    body: "每局游戏共8个回合。顺利通过第4回合可免费获赠1件里程碑遗物（若8件遗物已集齐则改为35声望）。",
  },
  boon: {
    term: "福缘",
    short: "仅限本回合生效的免费临时增益。",
    body: "紧随航道选择之后免费抽取，无任何副作用，并在本回合结束时自动失效。",
  },
};

const I18N_STRINGS = {
  en: {
    app_title: "PortMasters 2 Lite Edition",
    brand_name: "PortMasters 2",
    brand_sub: "Lite Edition",
    skip_link: "Skip to main content",
    ship_btn: "Flagship",
    save_btn: "Save",
    saved_btn: "Saved",
    save_tip: "Save game (Ctrl+S)",
    more_options: "More options",
    sound_mute: "Mute sound",
    sound_enable: "Enable sound",
    menu_explore: "Explore",
    menu_rank_trophies: "Captain Rank and Trophies",
    menu_manual: "Game Manual",
    menu_tips: "Strategy tips",
    menu_tour: "Quick tour",
    menu_record: "Match record",
    menu_voyage: "Voyage",
    menu_save: "Save voyage",
    menu_log: "Voyage log",
    menu_guided_show: "Show First Mate guide",
    menu_guided_hide: "Hide First Mate guide",
    menu_lang_switch: "Switch to Chinese",
    menu_session: "Session",
    menu_restart: "Restart run",
    menu_leave_match: "Leave match",
    menu_sign_out: "Sign out",
    lang_toggle_label: "Chinese",
    lang_toggle_title: "Switch language to Chinese",
    auth_lang_en: "English",
    auth_lang_zh: "Chinese",
    auth_lang_aria: "Language",
    aria_voyage_progress: "Round progress",
    aria_hud_summary: "Gold and Renown summary",
    aria_game_menu: "Game menu",
    aria_ship_ledger: "Flagship ledger",
    aria_stage_action: "Stage action",
    aria_harbor_hub: "Harbor Hub",
    aria_game_mode: "Game mode",
    aria_sea_lanes: "Sea lanes",
    aria_voyage_boons: "Fortunes",
    aria_ship_modules: "Ship modules",
    aria_encounter_choices: "Encounter choices",
    aria_harbor_desk: "Harbor desk",
    aria_manifest_summary: "Manifest summary",
    aria_dock_upkeep: "Dock Upkeep",
    aria_choose_cap: "Choose a Captain Role",
    aria_choose_ship: "Choose a Flagship",
    aria_dep_summary: "Departure summary",
    btn_manual_tip: "Game Manual and A to Z terms (F1)",
    btn_tips_tip: "Stage tips for this step",
    surge_tip: "Matching port or good orders pay +25% Gold",
    tax_tip: "10% tax on net round profit paid when leaving the Shipyard",
    rep_pill_tip: "Renown raises your score",
    order_relic_suffix: " · Relic",
    mp_match_finished: "Match finished",
    mp_status_active: "Active",
    hist_fleet_fallback: "Fleet",
    replace_mod_aria: "Replace {old} with {next}",
    cooldown_aria: "Cooldown {sec}",
    mp_player_tip: "{name}: {gold}, {rep}, Flagship {lv} ({state})",
    captain_fallback: "Captain",
    ship_fallback: "Flagship",
    room_fallback: "a room",
    stage_voyage_fallback: "Voyage",
    relic_one: "1 Relic",
    relic_many: "{n} Relics",
    auth_eyebrow: "PortMasters 2 · Maritime Ledger",
    auth_h1_pre: "PortMasters 2 ",
    auth_h1_em: "Lite Edition.",
    auth_desc:
      "Carry silk, Hemp Cloth, and Tea Leaves across five old ports. Weather the tides and outtrade rival fleets over eight rounds.",
    auth_pill_solo: "Solo Voyages",
    auth_pill_duel: "2P Duels",
    auth_pill_rooms: "5P Public Rooms",
    auth_login_title: "Welcome back aboard",
    auth_login_sub: "Sign in to return to port and inspect your fleet.",
    auth_reg_title: "Open your captain's ledger",
    auth_reg_sub: "Save your Rank, trophies, and full voyage record.",
    auth_tab_login: "Sign in",
    auth_tab_reg: "Create account",
    auth_user_lbl: "Username",
    auth_user_ph: "e.g. harbor_fox",
    auth_pw_lbl: "Password",
    auth_pw_ph_login: "Enter your password",
    auth_pw_ph_reg: "At least 6 characters",
    auth_conn_on: "Harbor server online",
    auth_conn_wait: "Connecting to harbor...",
    auth_err_connecting: "Still connecting to server. Please wait a second.",
    auth_err_bad_user:
      "Username must be 3 to 20 characters using letters, numbers, underscores, or dashes.",
    auth_err_bad_pw: "Password must be 6 to 128 characters.",
    hub_best: "{score} best Renown",
    hub_next_rank: "Next at Rank {rank}",
    hub_all_unlocked: "All unlocked",
    hub_tab_solo: "Solo",
    hub_tab_multi: "Co-op",
    hub_tab_record: "Record",
    hub_manual: "Manual",
    hub_tour: "Tour",
    hub_trophies: "Trophies",
    hub_sign_out: "Sign out",
    solo_choose_cap: "Choose a Captain Role",
    solo_choose_ship: "Choose a Flagship",
    solo_unlocked_of: "{n} of {total} unlocked",
    solo_cap_start: "{gold} start · {title}",
    solo_manifest_lbl: "Departure manifest",
    solo_ready_title: "Ready to cast off",
    solo_meta_survive: "Survive 8 rounds",
    solo_meta_rep: "Renown wins",
    solo_guided_title: "First Mate Guide",
    solo_guided_sub: "First Mate highlights each step through one guided round",
    solo_on: "On",
    solo_off: "Off",
    solo_set_sail: "Set sail",
    solo_resume: "Resume round {round} · {gold}",
    stage_route: "Route",
    stage_route_sub: "Lane & Fortune",
    stage_cargo: "Cargo",
    stage_cargo_sub: "Market & Artisans",
    stage_orders: "Orders",
    stage_orders_sub: "Sea & Ports",
    stage_dock: "Dock",
    stage_dock_sub: "Upkeep & Shipyard",
    task_sea_lane: "Sea Lane",
    task_boon: "Fortune",
    task_market: "Cargo Market",
    task_artisans: "Artisans",
    task_encounter: "Encounter",
    task_outcome: "Outcome",
    task_orders: "Port Orders",
    task_settlement: "Upkeep",
    task_shipyard: "Shipyard",
    task_module_draft: "Free Module",
    task_module_swap: "Replace Module",
    voyage_track: "Round {cur}/{max}",
    voyage_overline: "Round {cur} of {max} · Step {step} of {total} · {stage}",
    btn_manual: "Manual",
    btn_tips: "Tips",
    btn_back: "Back",
    btn_close: "Close",
    btn_cancel: "Cancel",
    btn_got_it: "Got it",
    btn_done: "Done",
    btn_next: "Next",
    btn_details: "Details",
    btn_log: "Log ({n})",
    hud_gold: "Gold",
    hud_rep: "Renown",
    hud_reputation: "Renown",
    hud_safe: "Safe",
    hud_short: "Short",
    rail_gold_tip:
      "Gold pays for cargo, upgrades, and Upkeep. Click for details.",
    rail_rep_tip:
      "Renown is your winning score. Complete Port Orders to raise it. Click for details.",
    rail_tax_tip: "Estimated Income tax due when leaving the Shipyard.",
    rail_upkeep_tip:
      "Upkeep is Artisan wages plus Ship upkeep, paid at Dock Settlement.",
    rail_safe_tax_tip: "Gold left after setting aside estimated Income tax.",
    rail_short_tax_tip: "Gold still needed for estimated Income tax.",
    rail_safe_upkeep_tip: "Gold left after setting aside Upkeep.",
    rail_short_upkeep_tip: "Gold still needed to cover Upkeep.",
    rail_income_tax: "Income tax",
    rail_upkeep_due: "Upkeep due",
    rail_wages_paid: "Wages paid {wages} · {maint}",
    rail_maint_tag: "Upkeep {maint}",
    rail_paid: "Paid",
    rail_yard_note: "Upkeep paid · Income tax on exit",
    rail_wages_maint: "Wages {wages} · Upkeep {maint}",
    rail_cargo_hold: "Cargo hold",
    rail_freight_off: "Shipping off {gold}",
    rail_at_dock: "At dock: {items}",
    rail_loadout: "Loadout",
    rail_none_installed: "None installed yet",
    rail_ship_drawer_title: "Flagship and cargo",
    kind_module: "Module",
    kind_relic: "Relic",
    kind_bane: "Bane",
    kind_sea_lane: "Sea Lane",
    kind_boon: "Fortune",
    guide_sea_lane:
      "Sets Shipping, order bonuses, and encounter odds for this round only.",
    guide_boon: "Free bonus lasting this round only alongside {lane}.",
    guide_market:
      "Buy goods before sailing. Keep Safe Gold green for Dock Upkeep.",
    guide_artisans:
      "Optional crafting: raw goods leave now, crafted goods arrive at Dock for the next round.",
    guide_event_choose:
      "One choice on the open water. Compare Cost, Gain, and Risk badges.",
    guide_event_out:
      "Review what changed on your Flagship before entering Port Orders.",
    guide_orders:
      "Ship ready orders for Net Gold (to survive) and Renown (to win).",
    guide_maint_due: "Workshop crafts arrive now. Review Upkeep before paying.",
    guide_maint_paid: "Upkeep is settled.",
    guide_yard:
      "Upgrade your Flagship Level permanently or draft a free Ship Module into an open module slot.",
    guide_yard_final:
      "Final permanent upgrades before settling Income tax and closing the ledger.",
    guide_mod_draft:
      "Free permanent Ship Module filling 1 module slot. Compare Gain against Tradeoff.",
    guide_mod_swap: "Choose which installed Ship Module to replace.",
    h_sea_lane: "Choose a Sea Lane",
    h_boon: "Pick a Fortune",
    h_market: "Cargo Market",
    h_artisans: "Artisan Workshop",
    h_event: "At sea",
    h_event_out: "Encounter resolved",
    h_orders: "Port Orders",
    h_maint: "Dock Settlement",
    h_shipyard: "Shipyard",
    h_mod_draft: "Draft a Ship Module",
    h_mod_swap_draft: "Swap in a Module",
    h_mod_swap: "Make room for {name}",
    best_v1: "Best for Round 1",
    one_voyage_risk: "1 round · {risk}",
    one_voyage_free: "1 round · Free",
    no_downside_dock: "No downside · expires after Dock",
    lane_selected: "Selected Sea Lane",
    lane_select: "Select Sea Lane",
    boon_selected: "Selected Fortune",
    boon_select: "Select Fortune",
    reroll_free: "Free reroll",
    reroll_cost: "Reroll · {gold}",
    reroll_used: "Used",
    chip_raw: "Raw",
    chip_crafted: "Crafted",
    btn_keep: "Keep",
    btn_kept: "Kept",
    btn_buy_lot: "Buy lot",
    btn_buy_risk: "Buy at risk",
    btn_low_gold: "Low Gold",
    btn_in_hold: "In hold",
    price_each_held: "{price} each · {have} in hold",
    price_short_held: "{price} · {have} held",
    need_gold: "Need {gold}",
    port_wants_good: "{port} wants {good}",
    harbor_desk: "Harbor desk",
    voyage_n: "Round {n}",
    kept_next_voyage: "Kept for next round: {port}",
    rumor_desk_hint:
      "Buy a Broker's Whisper to reveal guaranteed Port Orders before shopping.",
    btn_free: "Free",
    btn_rumor_cost: "Whisper · {gold}",
    btn_all_known: "All Whispers gathered",
    arrives_at_dock: "Arrives at Dock",
    at_dock_chip: "{good} ×{n} at Dock",
    wages_chip: "Wages {gold}",
    guild_weaver: "Weavers",
    guild_master: "Master Weavers",
    guild_sachet: "Sachet Makers",
    hire_weaver: "Hire weaver",
    hire_master: "Hire master",
    hire_sachet: "Hire maker",
    wage_at_dock: "{gold} wage at Dock",
    hired_count: "{n} hired",
    craft_good: "Craft {good}",
    craft_yield: "→ +{n} at Dock",
    worker_idle: "Idle",
    btn_release: "Dismiss",
    no_artisans_yet: "No {guild} aboard yet.",
    after_hire: "After hire: {left}",
    outcome_resolved: "Outcome resolved",
    changes_fleet: "Changes to your fleet",
    next_up_orders:
      "Next up: <strong>Port Orders</strong> · deliver cargo for Net Gold and Renown.",
    btn_choose: "Choose",
    btn_locked: "Locked",
    open_water: "Open water",
    stat_cargo: "Cargo",
    stat_hull: "Flagship",
    chip_elite: "Elite",
    chip_rumor: "Whisper",
    in_hold_ready: "{have} in hold · ready",
    need_more: "Need {n} more",
    need_short: "Need {n}",
    lbl_reward: "Reward",
    lbl_freight: "Shipping",
    lbl_vat: "VAT",
    tag_best_payout: "Best payout",
    tag_shares_cargo: "Shares cargo",
    btn_breakdown: "Breakdown",
    btn_shipped: "Shipped",
    btn_claim_elite: "Ship elite order",
    btn_ship_order: "Ship order",
    btn_missing: "Missing",
    manifest_summary: "Manifest summary",
    shipped_count: "{n} shipped",
    kpi_best_set: "Best ready set",
    kpi_none_ready: "None ready",
    kpi_at_dock: "At dock now",
    kpi_short: "Short {gold}",
    kpi_left: "{gold} left",
    kpi_after_ship: "After shipping",
    orders_foot_note: "{wages} wages · {maint} Ship upkeep · {n} ready now",
    dock_short_title: "Short of Upkeep",
    dock_settled_title: "Upkeep settled",
    dock_arrived_title: "Docked at port",
    dock_deliveries: "Workshop deliveries",
    dock_no_deliveries: "No crafted goods delivered into the hold this round.",
    dock_orders_shipped: "Orders shipped",
    dock_revenue: "Round revenue",
    dock_costs: "Round costs",
    dock_receipt: "Upkeep receipt",
    dock_wages_paid: "Artisan wages · paid",
    dock_gold_hand: "Gold on hand",
    dock_maint_paid: "Ship upkeep · paid",
    dock_maint_due: "Ship upkeep due",
    dock_shortfall: "Shortfall",
    dock_left_yard: "Carried to Shipyard",
    dock_short_note:
      "Without enough Gold to cover Upkeep, this run ends in port.",
    dock_tax_note:
      "Estimated Income tax: <strong>{tax}</strong>. Shipyard upgrades can shift that figure.",
    est_income_tax: "Est. Income tax {tax}",
    hull_of_3: "Flagship Level {lv} of 3 · {effect}",
    bays_fitted: "{used}/{max} fitted",
    bays_locked: "Slots locked",
    module_bays: "Module slots",
    bays_in_use_one: "{used} of {max} unlocked slot in use",
    bays_in_use_many: "{used} of {max} unlocked slots in use",
    open_bay: "Open module slot",
    open_bay_sub: "Draft a free Ship Module to occupy this slot.",
    locked_bay: "Locked module slot",
    locked_bay_sub: "Opens at Flagship Level {lv}.",
    active_bane_one: "Active Maritime Bane · {cost}",
    active_bane_many: "Active Maritime Banes · {cost} each",
    btn_cleanse: "Cleanse {name}",
    yard_upgrade_lbl: "Flagship upgrade · Permanent",
    yard_upgrade_h: "Upgrade to Flagship Level {lv}",
    yard_upgrade_max_h: "Max Flagship Level",
    yard_upgrade_p:
      "Cuts Shipping by another 5g on every order (floor 4g) and opens 1 new module slot.",
    yard_upgrade_max_p: "Your Flagship is at peak Flagship Level for this run.",
    yard_carry: "Carry forward <b>{gold}</b>",
    yard_after_upg: "After upgrade &amp; tax <b>{gold}</b>",
    btn_upgrade_ship: "Upgrade Flagship · {gold}",
    btn_max_hull: "Max Flagship Level",
    yard_mod_lbl: "Ship Modules · Permanent",
    chip_free_0g: "Free · 0g",
    yard_mod_swap_h: "Draft &amp; swap a Ship Module",
    yard_mod_free_h: "Draft a free Ship Module",
    yard_mod_swap_p:
      "All unlocked module slots are occupied. Inspect three Ship Modules for free and swap one out.",
    yard_mod_free_p:
      "Costs 0g. Inspect three permanent upgrades, compare Gain vs Tradeoff, and install one into your open slot.",
    yard_mod_lock_p:
      "Upgrade to Flagship Level 1 to open your first module slot.",
    btn_upgrade_first: "Upgrade first",
    btn_draft_swap: "Draft &amp; swap · Free",
    btn_draft_free: "Draft module · Free",
    chip_perm_swap: "Permanent · Swap",
    chip_perm_bay: "Permanent · 1 slot",
    lbl_gain: "Gain:",
    lbl_tradeoff: "Tradeoff:",
    mod_no_downside: "Specialty module · no downside",
    mod_selected: "Selected Ship Module",
    mod_select: "Select Ship Module",
    swap_incoming: "Incoming Ship Module",
    swap_alert:
      "Replacement is immediate. Check which benefit will leave your Flagship.",
    swap_remove: "Remove {name}",
    btn_replace: "Replace",
    dock_sel_lane: "Selected Sea Lane: <strong>{name}</strong>",
    dock_chart_lane: "Chart {name}",
    dock_sel_boon: "Selected Fortune: <strong>{name}</strong>",
    dock_take_boon: "Take {name}",
    dock_after_upkeep: "{left} after Upkeep",
    dock_artisans_one: "1 artisan assigned for Dock delivery",
    dock_artisans_many: "{n} artisans assigned for Dock delivery",
    dock_short_upkeep: "<strong>{gold} short</strong> for Dock Upkeep",
    dock_left_upkeep: "{gold} left after Dock Upkeep",
    dock_review_short: "Review shortfall",
    dock_ready_dock: "Ready to dock",
    dock_sail_dock: "Sail to dock",
    dock_upkeep_settled: "Upkeep settled",
    dock_left_maint: "{gold} left after Ship upkeep",
    dock_short_maint: "{gold} short of Ship upkeep",
    dock_enter_yard: "Enter Shipyard",
    dock_pay_maint: "Pay {gold} Ship upkeep",
    dock_est_tax: "Est. Income tax {tax} · {carry} carried forward",
    dock_close_ledger: "Close round ledger",
    dock_set_sail_next: "Set sail · Round {n}",
    dock_sel_mod: "Selected Ship Module: <strong>{name}</strong>",
    dock_swap_in: "Swap in {name}",
    dock_install: "Install {name}",
    dock_pick_replace: "Choose an installed Ship Module above to replace",
    dock_ev_resolved: "Encounter resolved · Ready to trade at port",
    dock_ev_continue: "Continue to Port Orders",
    dock_ev_pick: "Select a course of action above",
    dock_mp_bankrupt_wait: "Waiting for the remaining captains to finish",
    dock_ready_prefix: "Ready · {label}",
    dock_waiting_pill: "Ready ({ready}/{total})",
    mp_standings_btn: "Standings",
    mp_ready_pips: "Ready {ready}/{total}",
    mp_fleet_standings: "Fleet standings",
    mp_full_table: "Full table",
    mp_you_tag: " (you)",
    mp_plus_more: "+{n} more",
    mp_hero_title: "Fleet Harbor",
    mp_hero_sub:
      "Challenge a captain to a 2P duel or open a room for up to five.",
    mp_connected: "Connected",
    mp_reconnecting: "Reconnecting",
    mp_host_room: "Host room",
    mp_open_rooms: "Open rooms",
    mp_n_open: "{n} open",
    mp_captains_port: "Captains in port",
    mp_n_online: "{n} online",
    mp_host_label: "Host: {name} ({cur}/{max})",
    mp_btn_join: "Join",
    mp_btn_full: "Full",
    mp_no_rooms:
      "No public rooms open yet.<br>Host a room for up to 5 captains.",
    mp_rooms_foot:
      "Public rooms hold 2 to 5 captains. Hosts can invite or remove seats.",
    mp_status_avail: "Available",
    mp_status_sea: "At sea",
    mp_status_room: "In room",
    mp_chip_sea: "At sea",
    mp_chip_seated: "Seated",
    mp_chip_invited: "Invited",
    mp_btn_duel: "Duel",
    mp_quiet_harbor:
      "Quiet harbor for now.<br>Invite a friend to sail head to head.",
    mp_cd_foot:
      "Declining a duel or room invite puts a 20s cooldown on inviting that captain again.",
    mp_duel_lobby: "2P Duel Lobby",
    mp_berths_seated: "{cur} of {max} berths seated",
    mp_chip_host: "Host",
    mp_chip_ready: "Ready",
    mp_open_berth: "Open berth",
    mp_btn_invite_cap: "Invite captain",
    mp_btn_remove: "Remove",
    mp_chip_ready_sail: "Ready to sail",
    mp_chip_preparing: "Preparing",
    mp_chip_aboard: "Aboard",
    mp_btn_leave_room: "Leave room",
    mp_btn_ready_cancel: "Ready · Cancel",
    mp_btn_ready_duel: "Ready to duel",
    mp_btn_invite: "Invite",
    mp_btn_need_two: "Need 2 captains",
    mp_btn_start_match: "Start match",
    mp_wait_host: "Waiting for host",
    mp_duel_foot: "Both captains must ready up before departing.",
    mp_room_host_ready: "Launch when ready, or wait for more captains.",
    mp_room_host_need: "Invite another captain to open the match.",
    mp_room_guest_wait: "Your host will launch the voyage.",
    mp_host_modal_eyebrow: "Co-op",
    mp_host_modal_title: "Host a public room",
    mp_room_name_lbl: "Room name (optional)",
    mp_room_name_ph: "{name}'s Fleet",
    mp_max_caps_lbl: "Max captains",
    mp_n_caps: "{n} captains",
    mp_btn_create_room: "Create room",
    mp_invite_modal_eyebrow: "Public room",
    mp_invite_modal_title: "Invite a captain",
    mp_no_other_caps: "No other captains are currently in port.",
    mp_inv_room: "Room invite",
    mp_inv_duel: "Duel invite",
    mp_inv_room_body:
      "<strong>{name}</strong> invited you to join <strong>{room}</strong>.",
    mp_inv_duel_body:
      "<strong>{name}</strong> invited you to a two player duel.",
    mp_btn_accept: "Accept",
    mp_btn_decline: "Decline",
    mp_standings_eyebrow: "Round {cur} of {max} · Live standings",
    mp_standings_desc:
      "Standings update live as captains trade. Highest <strong>Renown</strong> wins (with <strong>Gold</strong> breaking ties).",
    mp_standings_foot:
      "{ready} of {active} active captains ready for next step",
    mp_state_left: "Left",
    mp_state_bankrupt: "Bankrupt",
    mp_state_rejoin: "Rejoining ({sec})",
    mp_state_ready: "Ready",
    mp_state_deciding: "Deciding",
    mp_mode_duel: "2P Duel",
    mp_mode_room: "Public room",
    hist_logged: "Voyages logged",
    hist_wins: "Victories",
    hist_best_rep: "Best Renown",
    hist_all: "All",
    hist_delete_all: "Delete all",
    hist_solo_voyage: "Solo voyage",
    hist_vs: "vs {names}",
    hist_voyages_of: "{done}/{max} rounds",
    hist_empty:
      "No voyages recorded yet.<br>Finish a solo or co-op run to fill your record.",
    hist_del_title: "Delete match record",
    hist_clear_title: "Delete all match records?",
    hist_clear_one:
      "This permanently deletes your <strong>1</strong> recorded match for <strong>{user}</strong>.",
    hist_clear_many:
      "This permanently deletes all <strong>{n}</strong> recorded solo and co-op matches for <strong>{user}</strong>.",
    out_won: "Won",
    out_victory: "Victory",
    out_draw: "Draw",
    out_lost: "Lost",
    out_bankrupt: "Bankrupt",
    out_left: "Left",
    res_title_won: "Victory!",
    res_title_draw: "It is a draw!",
    res_title_lost: "Match complete",
    res_title_bankrupt: "Fleet bankrupt",
    res_title_left: "Match left",
    res_lbl_won: "Winner",
    res_lbl_draw: "Draw",
    res_lbl_lost: "Finished",
    res_back_lobby: "Back to lobby",
    res_match_record: "Match record",
    bankrupt_chip_mp: "Bankrupt",
    bankrupt_chip_sp: "Run complete",
    bankrupt_mp_p:
      "Gold fell short of Upkeep. Stay to watch the other captains, or leave now. Your match record is saved either way.",
    bankrupt_sp_p:
      "Gold fell short of Upkeep. Your Captain Rank and XP stay with you.",
    btn_start_new_run: "Start a new run",
    btn_strategy_tips: "Strategy tips",
    endgame_title: "Grand voyage complete",
    endgame_p: "All {max} rounds cleared along the Silk Road.",
    endgame_sail_again: "Sail again",
    rating_sovereign: "Sovereign of the Silk Road",
    rating_tycoon: "Maritime Trade Tycoon",
    rating_accomplished: "Accomplished Merchant",
    rating_novice: "Novice Merchant",
    stat_voyages: "Rounds",
    stat_relics: "Relics",
    stat_rank: "Rank",
    rank_progress: "Rank {rank} progress",
    xp_of: "{cur} / {next} XP",
    xp_awarded: "+{xp} XP",
    manual_eyebrow: "Complete reference & terminology",
    manual_title: "Game Manual",
    manual_tab_flow: "How to Play",
    manual_tab_glossary: "All Terms",
    manual_tab_recipes: "Recipes",
    manual_tab_modifiers: "Modifiers",
    manual_tab_fleet: "Fleet",
    tips_eyebrow: "Stage tips",
    tips_overview: "Overview",
    tips_steps: "How to proceed",
    tips_terms: "Key terms",
    tips_advice: "Advice",
    tips_full_manual: "Full manual",
    gloss_eyebrow: "Terminology reference",
    gloss_all_terms: "All terms (A to Z)",
    loadout_eyebrow: "Flagship loadout",
    loadout_title: "Modules, Relics, and Banes",
    loadout_empty:
      "No Ship Modules, Relics, or Maritime Banes yet. Earn Relics from Elite Orders and draft free Ship Modules at the Shipyard.",
    loadout_mod_head: "Ship Modules ({used}/{max} installed) · Permanent",
    loadout_relic_head: "Relics ({n}) · Permanent passive",
    loadout_bane_head: "Maritime Banes ({n}) · Cleanse at Shipyard for 20g",
    loadout_mod_manual: "Module manual",
    log_eyebrow: "Round {cur} of {max}",
    log_title: "Captain's log",
    log_empty: "Your voyage notes will appear here.",
    receipt_summary:
      "Round {round} settled · {shipped} shipped · {bal} carried forward",
    receipt_rev: "Revenue",
    receipt_cost: "Costs",
    receipt_tax: "Income tax",
    receipt_net: "Net",
    order_modal_title: "Order payout breakdown",
    order_modal_reward: "Order Reward",
    order_modal_freight: "Shipping",
    order_modal_vat: "VAT (5%)",
    order_modal_jade: "Jade Abacus",
    order_modal_net: "Net Gold",
    order_modal_rep: "Renown earned",
    order_modal_note:
      "Net Gold is the immediate payout after Shipping and VAT, including fixed bonuses. Cargo Market purchases and end of round Income tax are separate. Random effects such as Salvage Crane refunds, Shadow Ledger VAT waivers, or Hidden Ledger audit fines may shift the final payout.",
    warn_eyebrow: "Round {round} · Upkeep warning",
    warn_orders_title: "Dock short of Gold?",
    warn_bankrupt_title: "Declare bankruptcy?",
    warn_body:
      "You have {money} Gold. {wagesPart}Ship upkeep costs {maint}. You need {shortage} more to cover Upkeep. {phasePart} {modePart}",
    warn_wages_part: "Artisan wages cost {wages}. ",
    warn_phase_orders:
      "Docking closes your Port Orders and commits your Flagship to these costs.",
    warn_phase_dock: "Your Gold cannot cover Upkeep.",
    warn_mode_mp: "Your fleet will be out of the match.",
    warn_mode_sp: "Your run will end.",
    warn_btn_orders: "Return to Port Orders",
    warn_btn_back: "Go back",
    warn_btn_dock: "Dock anyway",
    warn_btn_end: "End run",
    rumor_title: "Broker's Whisper",
    rumor_none_left: "No upcoming Port Orders remain to reveal.",
    rumor_desc_one:
      "Each purchase yields 1 clue that reveals an upcoming Port Order so you know what to buy. Cost: {cost}.",
    rumor_desc_many:
      "Each purchase yields {n} clues that reveal upcoming Port Orders so you know what to buy. Cost: {cost}.",
    rumor_buy_one: "Buy Whisper · {cost}",
    rumor_buy_many: "Buy Whispers · {cost}",
    rumor_none_btn: "All Whispers gathered this round",
    rumor_known_head: "Guaranteed Port Orders ({n})",
    rumor_wants: "Wants {good}",
    rumor_none_yet: "No Whispers bought yet.",
    ach_eyebrow: "Progress",
    ach_title: "Captain Rank and Trophies",
    ach_cap_rank: "Captain Rank {rank}",
    ach_sub: "Best Renown: {best} · Runs cleared: {runs}{next}",
    ach_next: " · Next unlock at Rank {rank}",
    ach_unlocks_lbl: "Captain Role and Flagship unlocks",
    ach_unlocked: "Unlocked",
    restart_mp_eyebrow: "Co-op match",
    restart_mp_title: "Leave this match?",
    restart_mp_body:
      "Leaving forfeits this match and records it as <strong>Left</strong> in your match record.",
    restart_mp_stay: "Stay in match",
    restart_sp_eyebrow: "Reset voyage",
    restart_sp_title: "Restart this run?",
    restart_sp_body:
      "Your current voyage, cargo, and upgrades will be cleared. Captain Rank, XP, and trophies are kept.",
    restart_sp_stay: "Keep playing",
    tour_eyebrow: "Quick tour · {cur} of {total}",
    tour_steps_aria: "Quick tour steps",
    coach_hide: "Hide",
    fit_low_gold: "Great fit · boosts low Gold",
    fit_flex_gold: "Flexible Gold boost",
    fit_silk_match: "Matches your Silk stock ({n})",
    fit_silk_need: "Best with Silk stock",
    fit_hemp_good: "Good for stocking Hemp Cloth",
    fit_hemp_have: "Hold already has Hemp Cloth",
    fit_crew_one: "Fits your 1 artisan",
    fit_crew_many: "Fits your {n} artisans",
    fit_crew_zero: "0 artisans hired",
    fit_gold_strong: "Strong with your Gold",
    fit_buy_lots: "Best when buying lots",
    fit_all_round: "Strong all round",
    fit_every_order: "Helps every order",
    fit_tax_big: "Saves big on Income tax",
    fit_tax_early: "Mild early impact",
    fit_econ_strong: "Strong economy pick",
    fit_lv3_free: "No downside at Flagship Level 3",
    fit_upg_early: "Upgrade Flagship early",
    fit_boost_one: "Boosts your artisan",
    fit_boost_many: "Boosts your artisans",
    fit_crew_zero_yet: "0 artisans hired yet",
    fit_risky_save: "High savings, carries risk",
    fit_silk_synergy: "No downside · Silk match",
    fit_specialty: "No downside · specialty",
    fit_smart_rumors: "No downside · smart Whispers",
    fit_free_refunds: "No downside · free refunds",
    fit_maint_warn: "Adds +10g Ship upkeep",
    fit_maint_heavy: "Heavy +10g Ship upkeep",
    toast_guided_done: "Guided round complete! You have the helm now.",
    toast_guided_hide:
      "First Mate guide hidden. Turn it back on anytime from the menu.",
    toast_guided_show: "First Mate guide enabled for this voyage.",
    toast_boon_need_gold: "Need 5 Gold to reroll Fortune choices.",
    toast_offer_released: "Offer released.",
    toast_offer_switched: "Switched kept offer to {port}.",
    toast_offer_kept: "Kept {port} offer for next round.",
    toast_market_need_gold: "Need {gold} to reroll the Cargo Market.",
    toast_buy_need_gold: "Not enough Gold. Need {gold}.",
    toast_no_more_rumors: "No more Broker's Whispers this round.",
    toast_rumor_need_one: "Need {gold} for a Broker's Whisper.",
    toast_rumor_need_many: "Need {gold} for Broker's Whispers.",
    toast_wage_warn: "Keep enough Gold to cover upcoming Artisan wages.",
    toast_sev_need: "Need {gold} for severance.",
    toast_hire_first: "Hire an artisan of this class first.",
    toast_short_mat: "Short on {good} to craft {product}.",
    toast_all_busy: "All artisans of this class are busy.",
    toast_inv_short: "Cargo hold is short on {good}.",
    toast_freight_short: "Need {gold} more to cover Shipping on this order.",
    toast_elite_relic: "Elite Relic: {name}!",
    toast_all_relics_rep: "All Relics owned: +35 Renown!",
    toast_milestone_relic: "Milestone Relic: {name}",
    toast_upg_need: "Need {gold} to upgrade Flagship.",
    toast_cleanse_need: "Need {gold} to cleanse a Maritime Bane.",
    toast_cleansed: "Cleansed {name}!",
    toast_trophy: "Trophy unlocked: {name}",
    toast_rank_up: "Captain Rank {rank} reached!",
    toast_rank_unlock: "Captain Rank {rank}! Unlocked: {names}",
    toast_mp_auto_sync: "Co-op progress syncs automatically.",
    toast_save_need_run: "Start a voyage first, then save it here.",
    toast_save_ended: "This run has ended. Start a new run to save again.",
    toast_saved: "Voyage progress saved.",
    toast_save_fail: "Could not save progress.",
    toast_resumed: "Resumed saved voyage!",
    toast_sound_on: "Sound enabled",
    toast_sound_off: "Sound muted",
    toast_no_active_run: "No active voyage to restart.",
    toast_mp_reconnecting: "Reconnecting to server. Try again in a moment.",
    toast_session_replaced: "Signed in from another tab.",
    toast_action_failed: "Action failed.",
    toast_inv_received: "Invite from {name}!",
    toast_inv_sent: "Invite sent to {name}.",
    toast_inv_declined: "{name} declined. {sec} cooldown.",
    toast_inv_accepted: "{name} accepted your invite!",
    toast_inv_exp_to: "Invite to {name} expired.",
    toast_inv_exp_from: "Invite from {name} expired.",
    toast_kicked: "You were removed from {room}.",
    toast_duel_cancelled: "Your opponent left the duel lobby.",
    toast_hist_cleared: "All match records deleted.",
    toast_hist_deleted: "Match record deleted.",
    toast_reconnected: "Reconnected to match.",
    toast_finish_match_hist:
      "Finish or leave your match to view your match record.",
    toast_lang_switched: "Language set to English.",
    chat_btn: "Chat",
    chat_title_room: "Room Chat",
    chat_title_match: "Fleet Chat",
    chat_open_aria: "Open fleet chat",
    chat_sub_captain: "1 captain in channel",
    chat_sub_captains: "{n} captains in channel",
    chat_quick_aria: "Quick messages",
    chat_empty: "No messages yet. Say hello to your fellow captains.",
    chat_placeholder: "Message fellow captains...",
    chat_send: "Send",
    quick_raw: "Raw goods",
    quick_crafted: "Crafted goods",
    quick_artisans: "Artisans",
    quick_cargo: "Cargo card",
    quick_order: "Order card",
    quick_card: "Share a card",
    quick_card_tip:
      "Share one of your cards during Cargo Market or Port Orders.",
    quick_none: "none",
    quick_raw_text: "Raw goods in hold: {items}",
    quick_crafted_text: "Crafted goods in hold: {items}",
    quick_artisans_text: "Artisans: {items}",
    quick_skilled: "{name} ×{n} (Skilled)",
    quick_unskilled: "{name} ×{n} (not Skilled)",
    quick_cargo_text: "Cargo card from {port}: {items} for {gold}",
    quick_order_text: "Order card for {port}: {items}, pays {gold}",
    quick_elite_text: "Elite Order card for {port}: {items}, pays {gold}",
    aid_ask: "Ask captains for {gold}",
    aid_asked: "Asked for {gold}",
    aid_need_one: "{name} needs {gold}",
    aid_need_many: "{n} captains need Gold",
    aid_message: "I am {gold} short for {reason}. Can anyone help?",
    aid_for_upkeep: "Upkeep",
    aid_for_loan: "a loan due now",
    aid_for_fortune: "a Fortune reroll",
    aid_for_market: "a Cargo Market reroll",
    aid_for_cargo: "a cargo lot",
    aid_for_whisper: "a Broker's Whisper",
    aid_for_severance: "Artisan severance",
    aid_for_shipping: "Shipping",
    aid_for_upgrade: "a Flagship upgrade",
    aid_for_cleanse: "a Bane cleanse",
    aid_mode_aria: "Pay or lend",
    aid_pay: "Pay",
    aid_lend: "Lend",
    aid_send: "Send {gold}",
    aid_cancel: "Cancel request",
    aid_pay_note: "A gift that never needs to be repaid.",
    aid_lend_note:
      "No interest. Collected after Income tax when the match ends.",
    aid_cannot_spare: "You need this Gold for your own costs.",
    aid_state_paid: "{name} paid {gold}",
    aid_state_lent: "{name} lent {gold}",
    aid_state_closed: "Request closed",
    gold_pay_in: "{name} paid {gold} for you.",
    gold_pay_out: "You paid {gold} for {name}.",
    gold_lend_in: "{name} lent you {gold}.",
    gold_lend_out: "You lent {gold} to {name}.",
    gold_repay_in: "{name} repaid you {gold}.",
    gold_repay_out: "You repaid {gold} to {name}.",
    loans_title: "Open loans",
    loans_note:
      "Loans carry no interest. Any balance is collected after Income tax when the match ends, and a captain who cannot cover it goes bankrupt. Repay any time from Fleet Standings.",
    loan_you_owe: "You owe {lender} <strong>{gold}</strong>",
    loan_owes_you: "{borrower} owes you <strong>{gold}</strong>",
    loan_between: "{borrower} owes {lender} <strong>{gold}</strong>",
    loan_repay: "Repay {gold}",
    loan_chip: "You owe {gold}",
    loan_warn_body:
      "You owe {debt} in loans and are {short} short. Closing the match now ends in bankruptcy.",
    loan_warn_close: "Close anyway",
    loan_result_paid: "{borrower} repaid {lender} {gold}",
    loan_result_unpaid: "{borrower} could not repay {lender} {gold}",
    dock_loans_due: "{debt} in loans and {tax} Income tax due now",
    dock_wages_due: "Artisan wages due",
    dock_short_note_mp:
      "Ask the other captains to pay or lend the missing Gold. Without it, your fleet goes bankrupt.",
    btn_watch_match: "Watch the match",
    watch_title: "Fleet status",
    watch_eyebrow: "Round {cur} of {max} · {stage}",
    err_AID_INVALID: "That Gold request is not valid.",
    err_AID_OPEN: "You already have an open Gold request.",
    err_AID_GONE: "That Gold request is no longer open.",
    err_AID_SHORT: "You do not have enough Gold.",
    err_LOAN_GONE: "That loan is already settled.",
    chat_toast_preview: "{name}: {text}",
    err_CHAT_EMPTY: "Message cannot be empty.",
    err_CHAT_RATE_LIMIT: "Sending messages too quickly. Pause a moment.",
    err_CHAT_NO_CHANNEL: "Join a co-op room or match to chat.",
    err_BAD_USERNAME:
      "Username must be 3 to 20 characters using letters, numbers, underscores, or dashes.",
    err_BAD_PASSWORD: "Password must be 6 to 128 characters.",
    err_USERNAME_TAKEN: "That username is already taken.",
    err_INVALID_CREDENTIALS: "Invalid username or password.",
    err_AUTH_REQUIRED: "Please sign in first.",
    err_BAD_OUTCOME: "Invalid match outcome.",
    err_BAD_JSON: "Invalid request format.",
    err_UNKNOWN_COMMAND: "Unknown server command.",
    err_INVITE_SELF: "You cannot invite yourself.",
    err_BUSY_SELF_DUEL:
      "Leave your current room or match before sending a duel invite.",
    err_BUSY_SELF: "Leave your current room or match first.",
    err_TARGET_OFFLINE: "That captain is no longer online.",
    err_TARGET_BUSY: "{target_name} is busy right now.",
    err_COOLDOWN: "Wait {sec} before inviting {target_name} again.",
    err_INVITE_PENDING: "You already have a pending invite to {target_name}.",
    err_ROOM_CLOSED: "That room is no longer open.",
    err_ROOM_FULL: "That room is already full.",
    err_NOT_IN_ROOM: "You are not in a room.",
    err_HOST_ONLY_INVITE: "Only the room host can invite captains.",
    err_ALREADY_IN_ROOM: "That captain is already in the room.",
    err_ROOM_INVITE_PENDING:
      "{target_name} already has an invite to this room.",
    err_PUBLIC_ROOM_ONLY_KICK:
      "You can only remove captains from a public room.",
    err_HOST_ONLY_KICK: "Only the host can remove captains.",
    err_KICK_SELF: "You cannot remove yourself. Leave the room instead.",
    err_NOT_IN_THIS_ROOM: "That captain is not in this room.",
    err_HOST_ONLY_START: "Only the host can start the match.",
    err_DUEL_NEED_BOTH: "Both captains must join before the duel starts.",
    err_DUEL_NEED_READY: "Both captains must ready up before the duel starts.",
    err_NEED_TWO_CAPTAINS: "Need at least 2 captains to start.",
    err_INVITE_INVALID: "This invite is no longer valid.",
    err_SENDER_UNAVAILABLE: "{sender_name} is no longer available.",
    err_OPPONENT_LEFT_DUEL: "Your opponent left the duel lobby.",
    ev_no_change: "No change to fleet",
    ev_guar_order: "+1 Guaranteed order",
    ev_plus_weaver: "+1 Weaver",
    ev_relic_delta: "Relic: {name}",
    ev_bane_delta: "Bane: {name}",
    ev_out_wreck_bane:
      "Recovered 2 Silk and 2 Tea Leaves, though reef barnacles clung to the hull!",
    ev_out_wreck_bane_owned:
      "Recovered 2 Silk and 2 Tea Leaves. Barnacle Hull was already aboard, so no new Bane took hold.",
    ev_out_wreck_clean:
      "Recovered 2 Silk and 2 Tea Leaves cleanly from the drifting crates!",
    ev_out_wreck_weaver: "A grateful Weaver joined your workshop!",
    ev_out_wreck_gold: "Found a waterlogged strongbox containing 24 Gold!",
    ev_out_antiq_buy: "Acquired {relic}!",
    ev_out_antiq_buy_rep: "No new relics left, gained 35 Renown instead!",
    ev_out_antiq_silk: "Traded Silk for {relic}!",
    ev_out_antiq_silk_rep: "Traded Silk for 35 Renown!",
    ev_out_antiq_decline: "Departed on schedule and gained 8 Renown.",
    ev_out_pirate_pay: "Paid 18 Gold toll and cleared the strait safely.",
    ev_out_pirate_goods: "Handed over supplies and slipped past the blockade.",
    ev_out_pirate_win: "Outran the corsairs! Crew morale surged for 20 Renown!",
    ev_out_pirate_loss:
      "Grazed by cannon fire! Emergency repairs cost {loss} Gold.",
    ev_out_pirate_empty:
      "Grazed by cannon fire! With 0g Gold, no Gold was lost.",
    ev_out_squall_shield: "Rode out the storm safely! Gained 12 Renown!",
    ev_out_squall_loss: "A rogue wave washed 1 unit of {good} overboard.",
    ev_out_squall_empty:
      "Weathered the squall with no raw goods aboard and zero losses.",
    ev_out_squall_pilot:
      "Skilled coastal pilot steered you clear for 10 Renown!",
    ev_out_auction_bane:
      "Won the auction! Unpacked 1 {good}, though harbor inspectors noted the ledger (Customs Scrutiny)!",
    ev_out_auction_bane_owned:
      "Won the auction! Unpacked 1 {good}. Customs Scrutiny was already active, so no new Bane took hold.",
    ev_out_auction_clean: "Won the auction! Unpacked 1 {good}!",
    ev_out_auction_intel:
      "Elders shared harbor manifests! 1 order is now guaranteed for Port Orders.",
    ev_out_auction_none: "The elders had no new manifests to share.",
    ev_out_auction_decline:
      "Declined the elders' auction and continued to Port Orders.",
  },
  zh: {
    app_title: "港口大师2：轻量版",
    brand_name: "港口大师2",
    brand_sub: "轻量版",
    skip_link: "跳至主内容",
    ship_btn: "旗舰",
    save_btn: "存档",
    saved_btn: "已存",
    save_tip: "保存单人进度",
    more_options: "更多选项",
    sound_mute: "静音",
    sound_enable: "开启音效",
    menu_explore: "探索",
    menu_rank_trophies: "船长阶位与奖杯",
    menu_manual: "游戏手册",
    menu_tips: "进阶策略",
    menu_tour: "快速导览",
    menu_record: "战绩档案",
    menu_voyage: "当前航程",
    menu_save: "保存航程",
    menu_log: "航海日志",
    menu_guided_show: "开启大副引导",
    menu_guided_hide: "隐藏大副引导",
    menu_lang_switch: "切换为英文",
    menu_session: "会话",
    menu_restart: "重新开局",
    menu_leave_match: "退出对局",
    menu_sign_out: "退出登录",
    lang_toggle_label: "英文",
    lang_toggle_title: "切换为英文界面",
    auth_lang_en: "英文",
    auth_lang_zh: "中文",
    auth_lang_aria: "界面语言",
    aria_voyage_progress: "回合进度",
    aria_hud_summary: "金币与声望总览",
    aria_game_menu: "游戏菜单",
    aria_ship_ledger: "旗舰账册",
    aria_stage_action: "阶段操作",
    aria_harbor_hub: "港口大厅",
    aria_game_mode: "游戏模式",
    aria_sea_lanes: "可选航道",
    aria_voyage_boons: "可选福缘",
    aria_ship_modules: "可选船舶模块",
    aria_encounter_choices: "海上奇遇选项",
    aria_harbor_desk: "港务案台",
    aria_manifest_summary: "货单总览",
    aria_dock_upkeep: "进港维护开支",
    aria_choose_cap: "选择船长身份",
    aria_choose_ship: "选择旗舰",
    aria_dep_summary: "启航清单",
    btn_manual_tip: "游戏手册与完整术语辞典",
    btn_tips_tip: "当前阶段玩法提示",
    surge_tip: "匹配热销港口或热销货物的订单多付25%金币",
    tax_tip: "离开船坞时按本回合净盈利征收10%所得税",
    rep_pill_tip: "声望是最终胜负得分",
    order_relic_suffix: " · 遗物",
    mp_match_finished: "对局结束",
    mp_status_active: "在场",
    hist_fleet_fallback: "联机船队",
    replace_mod_aria: "以{next}替换{old}",
    cooldown_aria: "冷却中：{sec}",
    mp_player_tip: "{name}：{gold}、{rep}、旗舰{lv}（{state}）",
    captain_fallback: "船长",
    ship_fallback: "旗舰",
    room_fallback: "公开房间",
    stage_voyage_fallback: "航程",
    relic_one: "1件遗物",
    relic_many: "{n}件遗物",
    auth_eyebrow: "港口大师2 · 航海账册",
    auth_h1_pre: "港口大师2：",
    auth_h1_em: "轻量版。",
    auth_desc:
      "运载丝绸、麻布与茶叶穿梭五大古港，乘风破浪，在八个回合中智胜群雄。",
    auth_pill_solo: "单人航行",
    auth_pill_duel: "双人对决",
    auth_pill_rooms: "五人公开房",
    auth_login_title: "欢迎归港登船",
    auth_login_sub: "登录您的账号，检阅船队并启航远征。",
    auth_reg_title: "开启船长账册",
    auth_reg_sub: "永久保存船长阶位、荣誉奖杯与全部战绩档案。",
    auth_tab_login: "账号登录",
    auth_tab_reg: "注册新号",
    auth_user_lbl: "用户名",
    auth_user_ph: "例如：harbor_fox",
    auth_pw_lbl: "密码",
    auth_pw_ph_login: "请输入密码",
    auth_pw_ph_reg: "至少6位字符",
    auth_conn_on: "港口服务器在线",
    auth_conn_wait: "正在连接港口服务器……",
    auth_err_connecting: "仍在连接服务器，请稍候片刻。",
    auth_err_bad_user: "用户名须为3至20位，仅限字母、数字、下划线或连字符。",
    auth_err_bad_pw: "密码长度须为6至128位字符。",
    hub_best: "最高{score}声望",
    hub_next_rank: "{rank}阶解锁",
    hub_all_unlocked: "全部解锁",
    hub_tab_solo: "单人航行",
    hub_tab_multi: "多人联机",
    hub_tab_record: "战绩档案",
    hub_manual: "手册",
    hub_tour: "导览",
    hub_trophies: "奖杯",
    hub_sign_out: "退出",
    solo_choose_cap: "选择船长身份",
    solo_choose_ship: "选择旗舰",
    solo_unlocked_of: "已解锁 {n}/{total}",
    solo_cap_start: "初始{gold} · {title}",
    solo_manifest_lbl: "启航清单",
    solo_ready_title: "扬帆待发",
    solo_meta_survive: "完成8个回合",
    solo_meta_rep: "声望决胜",
    solo_guided_title: "大副引导",
    solo_guided_sub: "大副将在1个回合内逐项标亮操作要点",
    solo_on: "开启",
    solo_off: "关闭",
    solo_set_sail: "扬帆起航",
    solo_resume: "继续第{round}回合 · {gold}",
    stage_route: "航线",
    stage_route_sub: "航道与福缘",
    stage_cargo: "备货",
    stage_cargo_sub: "市场与工匠",
    stage_orders: "订单",
    stage_orders_sub: "奇遇与交货",
    stage_dock: "进港",
    stage_dock_sub: "结算与船坞",
    task_sea_lane: "航道",
    task_boon: "福缘",
    task_market: "货物市场",
    task_artisans: "工坊工匠",
    task_encounter: "海上奇遇",
    task_outcome: "奇遇结果",
    task_orders: "港口订单",
    task_settlement: "结算",
    task_shipyard: "船坞",
    task_module_draft: "免费模块",
    task_module_swap: "替换模块",
    voyage_track: "第{cur}/{max}回合",
    voyage_overline:
      "第{cur}回合（共{max}回合）· 第{step}步（共{total}步）· {stage}",
    btn_manual: "手册",
    btn_tips: "提示",
    btn_back: "返回",
    btn_close: "关闭",
    btn_cancel: "取消",
    btn_got_it: "明白了",
    btn_done: "完成",
    btn_next: "下一步",
    btn_details: "详情",
    btn_log: "日志（{n}）",
    hud_gold: "金币",
    hud_rep: "声望",
    hud_reputation: "声望",
    hud_safe: "结余",
    hud_short: "缺口",
    rail_gold_tip: "金币用于购货、升级与维护开支，点击查看说明。",
    rail_rep_tip: "声望是最终胜负得分，交付港口订单可提升声望，点击查看说明。",
    rail_tax_tip: "离开船坞时按净盈利预估征收的所得税。",
    rail_upkeep_tip: "维护开支等于工匠工资与船只维护费之和，于进港结算时缴纳。",
    rail_safe_tax_tip: "扣除预估所得税后的结余金币。",
    rail_short_tax_tip: "距离预估所得税尚缺的金币。",
    rail_safe_upkeep_tip: "扣除进港维护开支后可放心使用的金币。",
    rail_short_upkeep_tip: "距离进港维护开支尚缺的金币。",
    rail_income_tax: "所得税",
    rail_upkeep_due: "待缴开支",
    rail_wages_paid: "已付工资{wages} · {maint}",
    rail_maint_tag: "维护费{maint}",
    rail_paid: "已结清",
    rail_yard_note: "维护已清 · 离港结所得税",
    rail_wages_maint: "工资{wages} · 维护费{maint}",
    rail_cargo_hold: "货舱存货",
    rail_freight_off: "运费减免{gold}",
    rail_at_dock: "进港入舱：{items}",
    rail_loadout: "旗舰配置",
    rail_none_installed: "尚未安装模块",
    rail_ship_drawer_title: "旗舰与货舱",
    kind_module: "船舶模块",
    kind_relic: "遗物",
    kind_bane: "海上厄运",
    kind_sea_lane: "航道",
    kind_boon: "福缘",
    guide_sea_lane: "决定本回合的运费、订单加成与海上奇遇概率。",
    guide_boon: "仅在本回合生效的免费增益，与{lane}相辅相成。",
    guide_market: "启航前采买货物，注意保持绿色结余以覆盖进港维护开支。",
    guide_artisans:
      "可选工坊：原料会立即扣除，成品于进港结算时入舱供下回合使用。",
    guide_event_choose: "外海突发奇遇，请比对各选项的花费、收益与风险标签。",
    guide_event_out: "先检视奇遇对船队带来的变化，再进入港口订单。",
    guide_orders: "交付就绪订单赚取净收益保运转，累积声望夺头筹。",
    guide_maint_due: "工坊成品现已入舱，请核对维护开支后缴费。",
    guide_maint_paid: "维护开支已结清。",
    guide_yard: "永久升级旗舰等级，或在空闲模块槽位免费抽取船舶模块。",
    guide_yard_final: "最终回合的最后一次整备，随后结算所得税并汇总战绩。",
    guide_mod_draft: "免费永久船舶模块，占用1个模块槽位，请权衡增益与代价。",
    guide_mod_swap: "请选择要替换掉的已装模块。",
    h_sea_lane: "选择航道",
    h_boon: "选择福缘",
    h_market: "货物市场",
    h_artisans: "工坊工匠",
    h_event: "海上奇遇",
    h_event_out: "奇遇结果",
    h_orders: "港口订单",
    h_maint: "进港结算",
    h_shipyard: "船坞",
    h_mod_draft: "抽取船舶模块",
    h_mod_swap_draft: "替换船舶模块",
    h_mod_swap: "为“{name}”腾出槽位",
    best_v1: "首回合推荐",
    one_voyage_risk: "仅本回合 · {risk}",
    one_voyage_free: "仅本回合 · 免费",
    no_downside_dock: "无副作用 · 进港后失效",
    lane_selected: "已选此航道",
    lane_select: "选择此航道",
    boon_selected: "已选此福缘",
    boon_select: "选择此福缘",
    reroll_free: "免费刷新",
    reroll_cost: "刷新 · {gold}",
    reroll_used: "已用完",
    chip_raw: "原料",
    chip_crafted: "成品",
    btn_keep: "保留",
    btn_kept: "已保留",
    btn_buy_lot: "买入货批",
    btn_buy_risk: "冒险买入",
    btn_low_gold: "金币不足",
    btn_in_hold: "已入舱",
    price_each_held: "单价{price} · 舱内{have}",
    price_short_held: "{price} · 存{have}",
    need_gold: "还差{gold}",
    port_wants_good: "{port}收购{good}",
    harbor_desk: "港务案台",
    voyage_n: "第{n}回合",
    kept_next_voyage: "已留待下回合：{port}",
    rumor_desk_hint: "购买牙行密语，可提前锁定本回合必然出现的港口订单。",
    btn_free: "免费",
    btn_rumor_cost: "密语 · {gold}",
    btn_all_known: "密语已全部探明",
    arrives_at_dock: "进港后入舱",
    at_dock_chip: "{good}×{n}进港入舱",
    wages_chip: "工资{gold}",
    guild_weaver: "纺织女工",
    guild_master: "纺织大师",
    guild_sachet: "香囊匠人",
    hire_weaver: "雇佣纺织女工",
    hire_master: "雇佣纺织大师",
    hire_sachet: "雇佣香囊匠人",
    wage_at_dock: "进港工资{gold}",
    hired_count: "已雇{n}名",
    craft_good: "制作{good}",
    craft_yield: "→ 进港+{n}",
    worker_idle: "空闲",
    btn_release: "遣散",
    no_artisans_yet: "船上尚未雇佣{guild}。",
    after_hire: "雇后余：{left}",
    outcome_resolved: "奇遇已结算",
    changes_fleet: "船队变动",
    next_up_orders:
      "下一环节：<strong>港口订单</strong>，交付货舱货物赚取净收益与声望。",
    btn_choose: "选择",
    btn_locked: "条件不足",
    open_water: "外海航段",
    stat_cargo: "总货量",
    stat_hull: "旗舰",
    chip_elite: "精英",
    chip_rumor: "密语",
    in_hold_ready: "舱内{have} · 可交付",
    need_more: "还差{n}份",
    need_short: "缺{n}",
    lbl_reward: "报酬",
    lbl_freight: "运费",
    lbl_vat: "增值税",
    tag_best_payout: "最优组合",
    tag_shares_cargo: "共用存货",
    btn_breakdown: "明细",
    btn_shipped: "已交付",
    btn_claim_elite: "交付精英订单",
    btn_ship_order: "交付订单",
    btn_missing: "货量不足",
    manifest_summary: "货单总览",
    shipped_count: "已交{n}笔",
    kpi_best_set: "当前最优组合",
    kpi_none_ready: "暂无可交",
    kpi_at_dock: "当前进港结余",
    kpi_short: "缺口{gold}",
    kpi_left: "结余{gold}",
    kpi_after_ship: "交付后结余",
    orders_foot_note: "工资{wages} · 维护费{maint} · {n}笔就绪",
    dock_short_title: "维护开支不足",
    dock_settled_title: "维护开支已结清",
    dock_arrived_title: "已抵港结算",
    dock_deliveries: "工坊进港成品",
    dock_no_deliveries: "本回合无工坊成品入舱。",
    dock_orders_shipped: "已交订单",
    dock_revenue: "本回合收入",
    dock_costs: "本回合支出",
    dock_receipt: "开支回执",
    dock_wages_paid: "工匠工资（已扣）",
    dock_gold_hand: "现有金币",
    dock_maint_paid: "船只维护费（已付）",
    dock_maint_due: "待缴船只维护费",
    dock_shortfall: "资金缺口",
    dock_left_yard: "带入船坞金币",
    dock_short_note: "金币不足以支付维护开支，本局航行将止步于此港。",
    dock_tax_note:
      "预估所得税：<strong>{tax}</strong>，船坞升级支出会影响最终税额。",
    est_income_tax: "预估所得税{tax}",
    hull_of_3: "旗舰{lv}/3级 · {effect}",
    bays_fitted: "已装{used}/{max}槽位",
    bays_locked: "槽位未解锁",
    module_bays: "模块槽位",
    bays_in_use_one: "已使用 {used}/{max} 个已解锁槽位",
    bays_in_use_many: "已使用 {used}/{max} 个已解锁槽位",
    open_bay: "空闲模块槽位",
    open_bay_sub: "可免费抽取一件船舶模块装入此槽位。",
    locked_bay: "未解锁模块槽位",
    locked_bay_sub: "旗舰升至{lv}级后解锁。",
    active_bane_one: "当前海上厄运 · 清除费{cost}",
    active_bane_many: "当前海上厄运 · 每项清除费{cost}",
    btn_cleanse: "清除{name}",
    yard_upgrade_lbl: "旗舰升级 · 永久生效",
    yard_upgrade_h: "升至旗舰{lv}级",
    yard_upgrade_max_h: "旗舰已满级",
    yard_upgrade_p: "每笔订单运费再减免5金（最低4金），并解锁1个新模块槽位。",
    yard_upgrade_max_p: "您的旗舰已达到本局最高旗舰等级。",
    yard_carry: "税后留存<b>{gold}</b>",
    yard_after_upg: "升级且缴税后留存<b>{gold}</b>",
    btn_upgrade_ship: "升级旗舰 · {gold}",
    btn_max_hull: "旗舰已满级",
    yard_mod_lbl: "船舶模块 · 永久生效",
    chip_free_0g: "免费 · 0金",
    yard_mod_swap_h: "免费抽取并替换模块",
    yard_mod_free_h: "免费抽取船舶模块",
    yard_mod_swap_p:
      "已解锁槽位均已装满。可免费查看三项船舶模块并替换其中一项。",
    yard_mod_free_p:
      "费用0金。查看三项永久模块，权衡增益与代价后装入空闲槽位。",
    yard_mod_lock_p: "请先升级至旗舰1级以开启首个模块槽位。",
    btn_upgrade_first: "请先升级旗舰",
    btn_draft_swap: "免费抽取替换",
    btn_draft_free: "免费抽取模块",
    chip_perm_swap: "永久 · 替换",
    chip_perm_bay: "永久 · 占1槽位",
    lbl_gain: "增益：",
    lbl_tradeoff: "代价：",
    mod_no_downside: "专精模块 · 无副作用",
    mod_selected: "已选此模块",
    mod_select: "选择此模块",
    swap_incoming: "待装入船舶模块",
    swap_alert: "替换立即生效，请确认将移除哪项现有加成。",
    swap_remove: "移除{name}",
    btn_replace: "确认替换",
    dock_sel_lane: "已选航道：<strong>{name}</strong>",
    dock_chart_lane: "启航 · {name}",
    dock_sel_boon: "已选福缘：<strong>{name}</strong>",
    dock_take_boon: "领受{name}",
    dock_after_upkeep: "扣除维护开支后{left}",
    dock_artisans_one: "已指派1名工匠，成品进港入舱",
    dock_artisans_many: "已指派{n}名工匠，成品进港入舱",
    dock_short_upkeep: "距离进港维护开支<strong>尚缺{gold}</strong>",
    dock_left_upkeep: "扣除进港维护开支后余{gold}",
    dock_review_short: "核查缺口",
    dock_ready_dock: "就绪进港",
    dock_sail_dock: "驶向港口",
    dock_upkeep_settled: "维护开支已结清",
    dock_left_maint: "缴纳船只维护费后余{gold}",
    dock_short_maint: "距离船只维护费尚缺{gold}",
    dock_enter_yard: "进入船坞",
    dock_pay_maint: "缴纳{gold}船只维护费",
    dock_est_tax: "预估所得税{tax} · 结转下回合{carry}",
    dock_close_ledger: "合上账册结算",
    dock_set_sail_next: "扬帆 · 第{n}回合",
    dock_sel_mod: "已选模块：<strong>{name}</strong>",
    dock_swap_in: "换入{name}",
    dock_install: "安装{name}",
    dock_pick_replace: "请在上方选择一项要替换的已装模块",
    dock_ev_resolved: "奇遇已结算 · 可前往港口贸易",
    dock_ev_continue: "前往港口订单",
    dock_ev_pick: "请在上方选择一个应对方案",
    dock_mp_bankrupt_wait: "等待其余船长完成对局",
    dock_ready_prefix: "就绪 · {label}",
    dock_waiting_pill: "已就绪（{ready}/{total}）",
    mp_standings_btn: "排行",
    mp_ready_pips: "就绪 {ready}/{total}",
    mp_fleet_standings: "船队排行",
    mp_full_table: "完整榜单",
    mp_you_tag: "（我）",
    mp_plus_more: "另{n}位",
    mp_hero_title: "联机港口",
    mp_hero_sub: "向在线船长发起双人对决，或创建最多五人的公开房间。",
    mp_connected: "已连接",
    mp_reconnecting: "重连中",
    mp_host_room: "创建房间",
    mp_open_rooms: "公开房间",
    mp_n_open: "{n}个开放",
    mp_captains_port: "在港船长",
    mp_n_online: "{n}人在线",
    mp_host_label: "房主：{name}（{cur}/{max}）",
    mp_btn_join: "加入",
    mp_btn_full: "已满",
    mp_no_rooms: "暂无开放中的公开房间。<br>可立即创建最多容纳5人的房间。",
    mp_rooms_foot: "公开房间可容纳2至5位船长，房主可邀请或移出成员。",
    mp_status_avail: "空闲",
    mp_status_sea: "航行中",
    mp_status_room: "房间内",
    mp_chip_sea: "航行中",
    mp_chip_seated: "已入座",
    mp_chip_invited: "已邀请",
    mp_btn_duel: "对决",
    mp_quiet_harbor: "港口暂时无人。<br>邀请好友展开一场丝路贸易对决吧。",
    mp_cd_foot: "对方拒绝邀请后，发起方需等待20秒才能再次邀请该船长。",
    mp_duel_lobby: "双人对决泊位",
    mp_berths_seated: "已入座 {cur}/{max} 泊位",
    mp_chip_host: "房主",
    mp_chip_ready: "已就绪",
    mp_open_berth: "空闲泊位",
    mp_btn_invite_cap: "邀请船长",
    mp_btn_remove: "移出",
    mp_chip_ready_sail: "已备好启航",
    mp_chip_preparing: "整备中",
    mp_chip_aboard: "已登船",
    mp_btn_leave_room: "离开房间",
    mp_btn_ready_cancel: "已就绪 · 取消",
    mp_btn_ready_duel: "准备对决",
    mp_btn_invite: "邀请",
    mp_btn_need_two: "至少需2位船长",
    mp_btn_start_match: "开始对局",
    mp_wait_host: "等待房主开局",
    mp_duel_foot: "双方均确认准备就绪后即可启航。",
    mp_room_host_ready: "随时可开局，或继续等候其他船长。",
    mp_room_host_need: "再邀请一位船长即可开局。",
    mp_room_guest_wait: "请等待房主启动航程。",
    mp_host_modal_eyebrow: "多人联机",
    mp_host_modal_title: "创建公开房间",
    mp_room_name_lbl: "房间名称（选填）",
    mp_room_name_ph: "{name}的船队",
    mp_max_caps_lbl: "人数上限",
    mp_n_caps: "{n}位船长",
    mp_btn_create_room: "创建房间",
    mp_invite_modal_eyebrow: "公开房间",
    mp_invite_modal_title: "邀请船长",
    mp_no_other_caps: "港口内目前没有其他在线船长。",
    mp_inv_room: "房间邀请",
    mp_inv_duel: "对决邀请",
    mp_inv_room_body:
      "<strong>{name}</strong>邀请您加入房间<strong>“{room}”</strong>。",
    mp_inv_duel_body: "<strong>{name}</strong>向您发起了双人对决邀请。",
    mp_btn_accept: "接受",
    mp_btn_decline: "拒绝",
    mp_standings_eyebrow: "第{cur}/{max}回合 · 实时排行",
    mp_standings_desc:
      "各位船长交易时榜单实时刷新。<strong>声望</strong>最高者胜出，同声望则比拼<strong>金币</strong>。",
    mp_standings_foot: "当前有{ready}/{active}位在场船长准备进入下一阶段",
    mp_state_left: "已离场",
    mp_state_bankrupt: "已破产",
    mp_state_rejoin: "重连中（{sec}）",
    mp_state_ready: "已就绪",
    mp_state_deciding: "决策中",
    mp_mode_duel: "双人对决",
    mp_mode_room: "公开房间",
    hist_logged: "累计航次",
    hist_wins: "胜场数",
    hist_best_rep: "最高声望",
    hist_all: "全部",
    hist_delete_all: "全部删除",
    hist_solo_voyage: "单人航行",
    hist_vs: "对手：{names}",
    hist_voyages_of: "完成{done}/{max}回合",
    hist_empty: "暂无战绩记录。<br>完成任意单人或多人对局后将记入档案。",
    hist_del_title: "删除此条记录",
    hist_clear_title: "删除全部战绩记录？",
    hist_clear_one:
      "此操作将永久删除<strong>{user}</strong>的<strong>1</strong>条战绩记录。",
    hist_clear_many:
      "此操作将永久删除<strong>{user}</strong>的全部<strong>{n}</strong>条单人与联机战绩记录。",
    out_won: "胜出",
    out_victory: "胜利",
    out_draw: "平局",
    out_lost: "落败",
    out_bankrupt: "破产",
    out_left: "离场",
    res_title_won: "旗开得胜！",
    res_title_draw: "旗鼓相当！",
    res_title_lost: "对局结束",
    res_title_bankrupt: "船队破产",
    res_title_left: "已退出对局",
    res_lbl_won: "榜首",
    res_lbl_draw: "平局",
    res_lbl_lost: "完赛",
    res_back_lobby: "返回联机大厅",
    res_match_record: "查看战绩档案",
    bankrupt_chip_mp: "已破产",
    bankrupt_chip_sp: "航程结束",
    bankrupt_mp_p:
      "金币不足以支付维护开支。您可留下观看其余船长的战况，也可直接退出，战绩均会保存。",
    bankrupt_sp_p: "金币不足以支付维护开支，您的船长阶位与经验已永久保留。",
    btn_start_new_run: "开启新航程",
    btn_strategy_tips: "进阶策略",
    endgame_title: "八海凯旋",
    endgame_p: "您已顺利完成丝路全部{max}个回合。",
    endgame_sail_again: "再次启航",
    rating_sovereign: "丝绸之路霸主",
    rating_tycoon: "海上贸易大亨",
    rating_accomplished: "成功商人",
    rating_novice: "新手商人",
    stat_voyages: "完成回合",
    stat_relics: "遗物",
    stat_rank: "船长阶位",
    rank_progress: "船长{rank}阶进度",
    xp_of: "{cur}/{next} 经验",
    xp_awarded: "+{xp}经验",
    manual_eyebrow: "完整规则与术语辞典",
    manual_title: "游戏手册",
    manual_tab_flow: "玩法规则",
    manual_tab_glossary: "术语辞典",
    manual_tab_recipes: "商品配方",
    manual_tab_modifiers: "效果图鉴",
    manual_tab_fleet: "船长旗舰",
    tips_eyebrow: "阶段提示",
    tips_overview: "本阶段概述",
    tips_steps: "操作步骤",
    tips_terms: "关键术语",
    tips_advice: "大副建议",
    tips_full_manual: "完整手册",
    gloss_eyebrow: "术语释义",
    gloss_all_terms: "全部术语辞典",
    loadout_eyebrow: "旗舰配置",
    loadout_title: "模块、遗物与海上厄运",
    loadout_empty:
      "尚未获得任何船舶模块、遗物或海上厄运。完成精英订单可得遗物，船坞可免费抽取模块。",
    loadout_mod_head: "船舶模块（{used}/{max}槽位）· 永久",
    loadout_relic_head: "遗物（{n}件）· 永久被动",
    loadout_bane_head: "海上厄运（{n}项）· 船坞20金清除",
    loadout_mod_manual: "模块图鉴",
    log_eyebrow: "第{cur}/{max}回合",
    log_title: "航海日志",
    log_empty: "您的航程大事记将记录在此处。",
    receipt_summary: "第{round}回合结算 · 交付{shipped}笔 · 结转{bal}",
    receipt_rev: "收入",
    receipt_cost: "支出",
    receipt_tax: "所得税",
    receipt_net: "净盈亏",
    order_modal_title: "订单收益明细",
    order_modal_reward: "订单报酬",
    order_modal_freight: "运费",
    order_modal_vat: "增值税（5%）",
    order_modal_jade: "翡翠算盘",
    order_modal_net: "净收益",
    order_modal_rep: "获得声望",
    order_modal_note:
      "净收益为订单报酬扣除运费与增值税并计入固定加成后的即时现金。市场采买支出与回合末所得税另行核算，打捞吊杆退还运费、暗账秘录免除增值税或隐秘账册稽查罚款等随机效果可能改变最终金额。",
    warn_eyebrow: "第{round}回合 · 开支警报",
    warn_orders_title: "金币不足仍要进港？",
    warn_bankrupt_title: "确认宣告破产？",
    warn_body:
      "您当前持有{money}金币。{wagesPart}船只维护费需{maint}，距维护开支尚缺{shortage}。{phasePart}{modePart}",
    warn_wages_part: "工匠工资需{wages}。",
    warn_phase_orders: "进港后将关闭本回合订单并强制结算上述费用。",
    warn_phase_dock: "现有金币已无法支付维护开支。",
    warn_mode_mp: "您的船队将退出本局角逐。",
    warn_mode_sp: "本局航行就此结束。",
    warn_btn_orders: "返回港口订单",
    warn_btn_back: "返回上一步",
    warn_btn_dock: "执意进港",
    warn_btn_end: "结束航行",
    rumor_title: "牙行密语",
    rumor_none_left: "本回合已无更多待揭示的港口订单。",
    rumor_desc_one:
      "每次购买可揭示1条线索，提前锁定1笔即将出现的保底港口订单，助你精准备货。费用：{cost}。",
    rumor_desc_many:
      "每次购买可揭示{n}条线索，提前锁定{n}笔即将出现的保底港口订单，助你精准备货。费用：{cost}。",
    rumor_buy_one: "购买密语 · {cost}",
    rumor_buy_many: "购买密语 · {cost}",
    rumor_none_btn: "本回合密语已全部探明",
    rumor_known_head: "已锁定保底订单（{n}）",
    rumor_wants: "收购{good}",
    rumor_none_yet: "尚未购买任何密语。",
    ach_eyebrow: "成长档案",
    ach_title: "船长阶位与荣誉奖杯",
    ach_cap_rank: "船长阶位 {rank}阶",
    ach_sub: "最高声望：{best} · 完赛次数：{runs}{next}",
    ach_next: " · 下一解锁：{rank}阶",
    ach_unlocks_lbl: "船长身份与旗舰解锁进度",
    ach_unlocked: "已解锁",
    restart_mp_eyebrow: "多人联机",
    restart_mp_title: "确认退出本局对局？",
    restart_mp_body:
      "退出即视作弃权，并在战绩档案中记为<strong>离场</strong>。",
    restart_mp_stay: "继续对局",
    restart_sp_eyebrow: "重置航程",
    restart_sp_title: "确认重新开局？",
    restart_sp_body:
      "当前航程进度、货物与模块将被清空，船长阶位、经验与奖杯会完整保留。",
    restart_sp_stay: "继续航行",
    tour_eyebrow: "快速导览 · 第{cur}/{total}页",
    tour_steps_aria: "快速导览步骤",
    coach_hide: "隐藏",
    fit_low_gold: "绝佳契合 · 缓解缺金",
    fit_flex_gold: "灵活补充资金",
    fit_silk_match: "契合舱内{n}份丝货",
    fit_silk_need: "适合持有丝绸时选用",
    fit_hemp_good: "利于囤积麻布",
    fit_hemp_have: "舱内麻布已较充裕",
    fit_crew_one: "契合现有1名工匠",
    fit_crew_many: "契合现有{n}名工匠",
    fit_crew_zero: "尚未雇佣工匠",
    fit_gold_strong: "契合当前充裕金币",
    fit_buy_lots: "适合多笔采买时选用",
    fit_all_round: "全面强力推荐",
    fit_every_order: "每笔订单皆可受益",
    fit_tax_big: "大幅节省所得税",
    fit_tax_early: "前期收益较温和",
    fit_econ_strong: "强力经济模块",
    fit_lv3_free: "旗舰3级已无副作用",
    fit_upg_early: "建议趁早升级旗舰",
    fit_boost_one: "强化现有工匠产出",
    fit_boost_many: "强化现有工坊产出",
    fit_crew_zero_yet: "尚未雇佣任何工匠",
    fit_risky_save: "省税可观，但含风险",
    fit_silk_synergy: "无副作用 · 丝货绝配",
    fit_specialty: "无副作用 · 专精路线",
    fit_smart_rumors: "无副作用 · 精准情报",
    fit_free_refunds: "无副作用 · 运费返还",
    fit_maint_warn: "船只维护费加10金",
    fit_maint_heavy: "维护压力较重（+10金）",
    toast_guided_done: "大副引导回合完成！接下来由您全权掌舵。",
    toast_guided_hide: "已隐藏大副引导，随时可在右上菜单重新开启。",
    toast_guided_show: "已为本航程开启大副引导。",
    toast_boon_need_gold: "刷新福缘需要5金币。",
    toast_offer_released: "已取消货批保留。",
    toast_offer_switched: "已将保留货批切换为{port}。",
    toast_offer_kept: "已为下一回合保留{port}货批。",
    toast_market_need_gold: "刷新货物市场需要{gold}。",
    toast_buy_need_gold: "金币不足，需要{gold}。",
    toast_no_more_rumors: "本回合已无更多牙行密语。",
    toast_rumor_need_one: "购买牙行密语需要{gold}。",
    toast_rumor_need_many: "购买牙行密语需要{gold}。",
    toast_wage_warn: "请预留足够金币以支付即将到来的工匠工资。",
    toast_sev_need: "遣散工匠需要{gold}遣散费。",
    toast_hire_first: "请先雇佣一名此类工匠。",
    toast_short_mat: "制作{product}所需的{good}不足。",
    toast_all_busy: "此类工匠目前均已安排任务。",
    toast_inv_short: "货舱中的{good}数量不足。",
    toast_freight_short: "还差{gold}才足以支付此订单的运费。",
    toast_elite_relic: "获得精英遗物：{name}！",
    toast_all_relics_rep: "已集齐全部遗物，改为获得35声望！",
    toast_milestone_relic: "里程碑遗物：{name}",
    toast_upg_need: "升级旗舰需要{gold}。",
    toast_cleanse_need: "清除海上厄运需要{gold}。",
    toast_cleansed: "已成功清除{name}！",
    toast_trophy: "解锁奖杯：{name}",
    toast_rank_up: "晋升至船长{rank}阶！",
    toast_rank_unlock: "晋升至船长{rank}阶！解锁：{names}",
    toast_mp_auto_sync: "多人联机进度会自动同步至服务器。",
    toast_save_need_run: "请先开始一段航程再进行存档。",
    toast_save_ended: "本局已结束，请开启新航程后再存档。",
    toast_saved: "航程进度已保存至本地。",
    toast_save_fail: "无法保存进度。",
    toast_resumed: "已读取本地存档！",
    toast_sound_on: "音效已开启",
    toast_sound_off: "已切换静音",
    toast_no_active_run: "当前没有进行中的航程可重置。",
    toast_mp_reconnecting: "正在重连服务器，请稍后再试。",
    toast_session_replaced: "账号已在另一标签页登录。",
    toast_action_failed: "操作未能完成。",
    toast_inv_received: "收到来自{name}的邀请！",
    toast_inv_sent: "已向{name}发出邀请。",
    toast_inv_declined: "{name}婉拒了邀请，进入{sec}冷却。",
    toast_inv_accepted: "{name}接受了您的邀请！",
    toast_inv_exp_to: "发往{name}的邀请已过期。",
    toast_inv_exp_from: "来自{name}的邀请已过期。",
    toast_kicked: "您已被移出房间“{room}”。",
    toast_duel_cancelled: "对手已离开双人对决泊位。",
    toast_hist_cleared: "已清空全部战绩记录。",
    toast_hist_deleted: "已删除该条战绩记录。",
    toast_reconnected: "已重新连回当前对局。",
    toast_finish_match_hist: "请先完成或退出当前对局再查看战绩档案。",
    toast_lang_switched: "已切换为中文界面。",
    chat_btn: "聊天",
    chat_title_room: "房间频道",
    chat_title_match: "船队频道",
    chat_open_aria: "打开船队聊天频道",
    chat_sub_captain: "频道内共1位船长",
    chat_sub_captains: "频道内共{n}位船长",
    chat_quick_aria: "快捷消息",
    chat_empty: "暂无消息，向同航的船长们打个招呼吧。",
    chat_placeholder: "向同局船长发送消息…",
    chat_send: "发送",
    quick_raw: "原料库存",
    quick_crafted: "成品库存",
    quick_artisans: "工匠名单",
    quick_cargo: "分享货批",
    quick_order: "分享订单",
    quick_card: "分享卡片",
    quick_card_tip: "可在货物市场或港口订单阶段分享一张卡片。",
    quick_none: "无",
    quick_raw_text: "我的原料库存：{items}",
    quick_crafted_text: "我的成品库存：{items}",
    quick_artisans_text: "我的工匠：{items}",
    quick_skilled: "{name} ×{n}（熟练）",
    quick_unskilled: "{name} ×{n}（未熟练）",
    quick_cargo_text: "{port}货批：{items}，售价{gold}",
    quick_order_text: "{port}订单：{items}，报酬{gold}",
    quick_elite_text: "{port}精英订单：{items}，报酬{gold}",
    aid_ask: "向船长求助{gold}",
    aid_asked: "已求助{gold}",
    aid_need_one: "{name}急需{gold}",
    aid_need_many: "{n}位船长急需金币",
    aid_message: "我还差{gold}用于{reason}，哪位船长能帮忙？",
    aid_for_upkeep: "维护开支",
    aid_for_loan: "到期借款",
    aid_for_fortune: "刷新福缘",
    aid_for_market: "刷新货物市场",
    aid_for_cargo: "购买货批",
    aid_for_whisper: "牙行密语",
    aid_for_severance: "工匠遣散费",
    aid_for_shipping: "订单运费",
    aid_for_upgrade: "升级旗舰",
    aid_for_cleanse: "清除厄运",
    aid_mode_aria: "选择代付或借出",
    aid_pay: "代付",
    aid_lend: "借出",
    aid_send: "支付{gold}",
    aid_cancel: "取消求助",
    aid_pay_note: "无偿赠予，对方无需偿还。",
    aid_lend_note: "不计利息，对局结束时在所得税之后自动扣还。",
    aid_cannot_spare: "您需留足金币支付自身开支。",
    aid_state_paid: "{name}已代付{gold}",
    aid_state_lent: "{name}已借出{gold}",
    aid_state_closed: "求助已关闭",
    gold_pay_in: "{name}为您代付了{gold}。",
    gold_pay_out: "您为{name}代付了{gold}。",
    gold_lend_in: "{name}借给您{gold}。",
    gold_lend_out: "您借给{name}{gold}。",
    gold_repay_in: "{name}已向您还款{gold}。",
    gold_repay_out: "您已向{name}还款{gold}。",
    loans_title: "未结借款",
    loans_note:
      "借款不计利息。对局结束时在所得税之后自动扣还余款，金币不足者将宣告破产。可随时在船队排行中提前还款。",
    loan_you_owe: "您欠{lender}<strong>{gold}</strong>",
    loan_owes_you: "{borrower}欠您<strong>{gold}</strong>",
    loan_between: "{borrower}欠{lender}<strong>{gold}</strong>",
    loan_repay: "还款{gold}",
    loan_chip: "您欠款{gold}",
    loan_warn_body:
      "您尚有{debt}借款未还，目前还差{short}。现在结束对局将宣告破产。",
    loan_warn_close: "执意结束",
    loan_result_paid: "{borrower}已向{lender}还清{gold}",
    loan_result_unpaid: "{borrower}未能向{lender}偿还{gold}",
    dock_loans_due: "现需偿还借款{debt}并缴纳所得税{tax}",
    dock_wages_due: "待付工匠工资",
    dock_short_note_mp:
      "可请其他船长代付或借出所缺金币，若无人相助，船队将宣告破产。",
    btn_watch_match: "留下观战",
    watch_title: "船队状态",
    watch_eyebrow: "第{cur}/{max}回合 · {stage}",
    err_AID_INVALID: "该金币求助无效。",
    err_AID_OPEN: "您已有一项进行中的求助。",
    err_AID_GONE: "该求助已关闭。",
    err_AID_SHORT: "您的金币不足。",
    err_LOAN_GONE: "该借款已结清。",
    chat_toast_preview: "{name}：{text}",
    err_CHAT_EMPTY: "消息内容不能为空。",
    err_CHAT_RATE_LIMIT: "发言过于频繁，请稍后再试。",
    err_CHAT_NO_CHANNEL: "加入多人联机房间或对局后即可聊天。",
    err_BAD_USERNAME: "用户名须为3至20位，仅限字母、数字、下划线或连字符。",
    err_BAD_PASSWORD: "密码长度须为6至128位字符。",
    err_USERNAME_TAKEN: "该用户名已被注册。",
    err_INVALID_CREDENTIALS: "用户名或密码不正确。",
    err_AUTH_REQUIRED: "请先登录账号。",
    err_BAD_OUTCOME: "无效的对局结果。",
    err_BAD_JSON: "请求数据格式有误。",
    err_UNKNOWN_COMMAND: "未知的服务器指令。",
    err_INVITE_SELF: "不能邀请自己。",
    err_BUSY_SELF_DUEL: "请先离开当前房间或对局再发起对决邀请。",
    err_BUSY_SELF: "请先离开当前房间或对局。",
    err_TARGET_OFFLINE: "该船长已离线。",
    err_TARGET_BUSY: "{target_name}目前正忙。",
    err_COOLDOWN: "请等待{sec}后再邀请{target_name}。",
    err_INVITE_PENDING: "您向{target_name}发出的邀请尚未得到回复。",
    err_ROOM_CLOSED: "该房间已关闭。",
    err_ROOM_FULL: "该房间人数已满。",
    err_NOT_IN_ROOM: "您当前不在任何房间中。",
    err_HOST_ONLY_INVITE: "仅房主可以邀请其他船长。",
    err_ALREADY_IN_ROOM: "该船长已在房间中。",
    err_ROOM_INVITE_PENDING: "{target_name}已收到此房间的邀请。",
    err_PUBLIC_ROOM_ONLY_KICK: "仅公开房间支持移出成员。",
    err_HOST_ONLY_KICK: "仅房主可以移出成员。",
    err_KICK_SELF: "无法移出自己，请改用离开房间。",
    err_NOT_IN_THIS_ROOM: "该船长不在此房间内。",
    err_HOST_ONLY_START: "仅房主可以启动对局。",
    err_DUEL_NEED_BOTH: "需两位船长均在泊位后方可开局。",
    err_DUEL_NEED_READY: "需双方均准备就绪后方可开局。",
    err_NEED_TWO_CAPTAINS: "至少需要2位船长才能开局。",
    err_INVITE_INVALID: "该邀请已失效。",
    err_SENDER_UNAVAILABLE: "{sender_name}目前不可用。",
    err_OPPONENT_LEFT_DUEL: "对手已离开双人对决泊位。",
    ev_no_change: "船队无变动",
    ev_guar_order: "+1笔保底订单",
    ev_plus_weaver: "+1名纺织女工",
    ev_relic_delta: "遗物：{name}",
    ev_bane_delta: "厄运：{name}",
    ev_out_wreck_bane: "打捞到2份丝绸与2份茶叶，但船底附上了藤壶！",
    ev_out_wreck_bane_owned:
      "打捞到2份丝绸与2份茶叶；船上本就有藤壶覆底，未再叠加新厄运。",
    ev_out_wreck_clean: "顺利从漂流木箱中打捞出2份丝绸与2份茶叶！",
    ev_out_wreck_weaver: "一位心怀感激的纺织女工加入了您的工坊！",
    ev_out_wreck_gold: "找到一只进水的铁匣，内藏24金币！",
    ev_out_antiq_buy: "成功购得{relic}！",
    ev_out_antiq_buy_rep: "已集齐全部遗物，改为获得35声望！",
    ev_out_antiq_silk: "以丝绸换得{relic}！",
    ev_out_antiq_silk_rep: "以丝绸换得35声望！",
    ev_out_antiq_decline: "准点启航，获得8声望。",
    ev_out_pirate_pay: "缴纳18金币买路钱，安然驶出海峡。",
    ev_out_pirate_goods: "交出物资后顺利绕过封锁线。",
    ev_out_pirate_win: "成功甩开海盗！士气大振，获得20声望！",
    ev_out_pirate_loss: "船舷遭炮火擦伤，紧急抢修花费{loss}金币。",
    ev_out_pirate_empty: "船舷遭炮火擦伤，但舱中并无余金可损。",
    ev_out_squall_shield: "安然渡过风暴！获得12声望！",
    ev_out_squall_loss: "巨浪卷走了甲板上的1份{good}。",
    ev_out_squall_empty: "舱中没有原料可损，平安度过狂风。",
    ev_out_squall_pilot: "老练领航员带路避险，获得10声望！",
    ev_out_auction_bane: "竞拍得手，开箱获1件{good}，但关务稽核盯上了账册！",
    ev_out_auction_bane_owned:
      "竞拍得手，开箱获1件{good}；关务稽核本已生效，未再叠加新厄运。",
    ev_out_auction_clean: "竞拍得手，开箱获1件{good}！",
    ev_out_auction_intel: "耆老分享了港口货单，港口订单阶段已锁定1笔保底订单。",
    ev_out_auction_none: "耆老手中已无更多货单可分享。",
    ev_out_auction_decline: "婉拒了秘拍会，径直驶往港口订单。",
  },
};

function loadInitialLang() {
  try {
    const saved = localStorage.getItem("portmasters_lang");
    if (saved === "zh" || saved === "en") return saved;
  } catch {}
  return "en";
}

let _currentLang = loadInitialLang();

function getLang() {
  return _currentLang === "zh" ? "zh" : "en";
}

function isZh() {
  return getLang() === "zh";
}

function t(key, params = null) {
  const dict = I18N_STRINGS[getLang()] || I18N_STRINGS.en;
  let str = dict[key];
  if (str === undefined) str = I18N_STRINGS.en[key];
  if (str === undefined) return String(key);
  if (params && typeof params === "object") {
    for (const [k, v] of Object.entries(params)) {
      str = str.split(`{${k}}`).join(String(v));
    }
  }
  return str;
}

function tGold(n) {
  return isZh() ? `${n}金` : `${n}g`;
}

function tGoldWord(n) {
  return isZh() ? `${n}金币` : `${n} Gold`;
}

function tSignedGold(n) {
  if (n > 0) return isZh() ? `+${n}金` : `+${n}g`;
  if (n < 0) return isZh() ? `-${Math.abs(n)}金` : `-${Math.abs(n)}g`;
  return isZh() ? "0金" : "0g";
}

function tRep(n) {
  return isZh() ? `${n}声望` : `${n} Renown`;
}

function tLevel(n) {
  return isZh() ? `${n}级` : `Lv ${n}`;
}

function tHullLevel(n) {
  return isZh() ? `旗舰${n}级` : `Flagship Level ${n}`;
}

function tRank(n) {
  return isZh() ? `${n}阶` : `Rank ${n}`;
}

function tSecShort(n) {
  return isZh() ? `${n}秒` : `${n}s`;
}

function tSeconds(n) {
  if (isZh()) return `${n}秒`;
  return n === 1 ? "1 second" : `${n} seconds`;
}

function tRemainingGold(value) {
  if (isZh()) return value >= 0 ? `余${value}金` : `缺${-value}金`;
  return value >= 0 ? `${value}g left` : `${-value}g short`;
}

function tJoin(arr) {
  return arr.join(isZh() ? "、" : ", ");
}

function tPort(port) {
  if (!port) return "";
  return isZh() ? I18N_PORTS_ZH[port] || port : port;
}

function tPortShort(port) {
  if (!port) return "";
  return isZh() ? I18N_PORTS_SHORT_ZH[port] || port : String(port);
}

function tGood(good) {
  if (!good) return "";
  return isZh() ? I18N_GOODS_ZH[good] || good : good;
}

function tGoodShort(good) {
  if (!good) return "";
  return isZh() ? I18N_GOODS_ZH[good] || good : String(good);
}

function tArtisanType(type) {
  if (type === "weaver") return isZh() ? "纺织女工" : "weaver";
  if (type === "master") return isZh() ? "纺织大师" : "master weaver";
  return isZh() ? "香囊匠人" : "sachet maker";
}

function tArtisanTypeTitle(type) {
  if (type === "weaver") return isZh() ? "纺织女工" : "Weaver";
  if (type === "master") return isZh() ? "纺织大师" : "Master Weaver";
  return isZh() ? "香囊匠人" : "Sachet Maker";
}

function tCaptain(cap) {
  if (!cap) return { id: "", name: "", title: "", desc: "" };
  if (!isZh()) return cap;
  const zh = I18N_CAPTAINS_ZH[cap.id];
  return zh ? { ...cap, ...zh } : cap;
}

function tShip(ship) {
  if (!ship) return { id: "", name: "", effectLabel: "", desc: "" };
  if (!isZh()) return ship;
  const zh = I18N_SHIPS_ZH[ship.id];
  return zh ? { ...ship, ...zh } : ship;
}

function tLane(lane) {
  if (!lane) return null;
  if (!isZh()) return lane;
  const zh = I18N_LANES_ZH[lane.id];
  return zh ? { ...lane, ...zh } : lane;
}

function tBoon(boon) {
  if (!boon) return null;
  if (!isZh()) return boon;
  const zh = I18N_BOONS_ZH[boon.id];
  return zh ? { ...boon, ...zh } : boon;
}

function tModule(mod) {
  if (!mod) return null;
  if (!isZh()) return mod;
  const zh = I18N_MODULES_ZH[mod.id];
  return zh ? { ...mod, ...zh } : mod;
}

function tRelic(relicOrId) {
  const r = typeof relicOrId === "string" ? RELICS[relicOrId] : relicOrId;
  if (!r) return null;
  if (!isZh()) return r;
  const zh = I18N_RELICS_ZH[r.id];
  return zh ? { ...r, ...zh } : r;
}

function tBane(baneOrId) {
  const b = typeof baneOrId === "string" ? BANES[baneOrId] : baneOrId;
  if (!b) return null;
  if (!isZh()) return b;
  const zh = I18N_BANES_ZH[b.id];
  return zh ? { ...b, ...zh } : b;
}

function tEvent(ev) {
  if (!ev) return null;
  if (!isZh()) return ev;
  const zh = I18N_EVENTS_ZH[ev.id];
  if (!zh) return ev;
  return {
    ...ev,
    title: zh.title,
    text: zh.text,
    choices: ev.choices.map((ch, idx) => ({
      ...ch,
      ...(zh.choices[idx] || {}),
    })),
  };
}

function tAchievement(a) {
  if (!a) return null;
  if (!isZh()) return a;
  const zh = I18N_ACHIEVEMENTS_ZH[a.id];
  return zh ? { ...a, ...zh } : a;
}

function tGlossaryEntry(key) {
  const base = GLOSSARY[key];
  if (!base) return null;
  if (!isZh()) return base;
  return I18N_GLOSSARY_ZH[key] || base;
}

function tServerError(msg) {
  if (!msg || typeof msg !== "object") return t("toast_action_failed");
  const code = msg.code || "";
  const key = `err_${code}`;
  if (I18N_STRINGS.en[key]) {
    return t(key, {
      target_name: msg.target_name || "",
      sender_name: msg.sender_name || "",
      sec: tSeconds(msg.retry_after || 20),
    });
  }
  return isZh()
    ? t("toast_action_failed")
    : msg.message || t("toast_action_failed");
}

function tLogEntry(entry) {
  if (typeof entry === "string") return entry;
  if (!entry || !entry.key) return "";
  const p = entry.params || {};
  const zh = isZh();
  switch (entry.key) {
    case "welcome":
      return zh
        ? "欢迎来到《港口大师2：轻量版》。"
        : "Welcome to PortMasters 2 Lite Edition.";
    case "embark": {
      const cap = tCaptain(CAPTAINS.find((c) => c.id === p.capId));
      const ship = tShip(SHIP_TYPES.find((s) => s.id === p.shipId));
      return zh
        ? `${cap.name}驾驶${ship.name}启航出发。`
        : `${cap.name} embarked aboard a ${ship.name}.`;
    }
    case "choose_lane":
      return zh
        ? `第${p.round}回合：请选择航道。`
        : `Round ${p.round}: Choose a Sea Lane.`;
    case "charted_lane": {
      const lane = tLane(SEA_LANES.find((l) => l.id === p.laneId));
      return zh
        ? `第${p.round}回合选定航道：${lane ? lane.name : p.laneId}。`
        : `Charted ${lane ? lane.name : p.laneId} for Round ${p.round}.`;
    }
    case "compass_aligned":
      return zh
        ? `第${p.round}回合罗盘归位，抽取福缘。`
        : `Compass aligned for Round ${p.round}.`;
    case "boon_reroll_free":
      return zh
        ? "象牙骰子触发，免费刷新一次福缘。"
        : "Ivory Dice granted a free Fortune reroll.";
    case "boon_reroll_paid":
      return zh
        ? "花费5金币刷新福缘。"
        : "Rerolled Fortune choices for 5 Gold.";
    case "boon_locked": {
      const b = tBoon(BOONS.find((x) => x.id === p.boonId));
      return zh
        ? `选定福缘：${b ? b.name : p.boonId}。`
        : `Fortune chosen: ${b ? b.name : p.boonId}.`;
    }
    case "guild_credit":
      return zh
        ? `应急贷款发放${p.gold}金币。`
        : `Emergency Loan granted ${p.gold} Gold.`;
    case "oracle_rumor":
      return zh
        ? "港口先知免费探明了一条牙行密语。"
        : "Harbor Oracle uncovered a free Broker's Whisper.";
    case "market_open":
      return zh
        ? `第${p.round}回合 · 货物市场开市（${tPort(p.port)}热销）`
        : `Round ${p.round} · Cargo Market (${tPort(p.port)} surges)`;
    case "market_reroll_free":
      return zh
        ? "象牙骰子触发，免费刷新一次货物市场。"
        : "Ivory Dice granted a free Cargo Market reroll.";
    case "market_reroll_paid":
      return zh
        ? "花费6金币刷新货物市场。"
        : "Rerolled Cargo Market for 6 Gold.";
    case "bought_cargo":
      return zh
        ? `在${tPort(p.port)}购入货批，花费${tGold(p.cost)}。`
        : `Bought cargo at ${tPort(p.port)} for ${p.cost}g.`;
    case "rumor_found":
      return zh
        ? `密语：${tPort(p.port)}收购${tGood(p.item)}。`
        : `Whisper: ${tPort(p.port)} seeks ${tGood(p.item)}.`;
    case "bought_rumors":
      return zh
        ? `花费${tGoldWord(p.cost)}购买${p.count}条牙行密语。`
        : `Bought ${p.count === 1 ? "1 Broker's Whisper" : `${p.count} Broker's Whispers`} for ${p.cost} Gold.`;
    case "hired_artisan":
      return zh
        ? `新雇佣1名${tArtisanType(p.type)}。`
        : `Hired a new ${tArtisanType(p.type)}.`;
    case "fired_artisan":
      return zh
        ? `解雇1名工匠，支付遣散费${tGold(p.wage)}。`
        : `Dismissed an artisan with ${p.wage}g severance.`;
    case "assigned_task":
      return zh
        ? `已指派工匠制作${tGood(p.task)}。`
        : `Assigned ${tGood(p.task)} to an artisan.`;
    case "encounter_start": {
      const ev = tEvent(EVENTS.find((x) => x.id === p.eventId));
      return zh
        ? `海上奇遇：${ev ? ev.title : p.eventId}。`
        : `Encounter: ${ev ? ev.title : p.eventId}.`;
    }
    case "event_outcome":
      return tEventOutcomeText(p);
    case "orders_open":
      return zh
        ? `第${p.round}回合 · 港口订单`
        : `Round ${p.round} · Port Orders`;
    case "shadow_waived_vat":
      return zh
        ? "暗账秘录生效，免除本笔增值税。"
        : "Shadow Ledger waived VAT.";
    case "crane_refund":
      return zh
        ? `打捞吊杆触发，退还运费${tGold(p.amount)}。`
        : `Salvage Crane refunded ${p.amount}g Shipping.`;
    case "jade_abacus_gold":
      return zh ? "翡翠算盘生效，额外获得4金。" : "Jade Abacus granted 4g.";
    case "audit_seized":
      return zh
        ? `遭遇税务稽查！罚没${tGold(p.amount)}。`
        : `Tax Audit! Lost ${p.amount}g.`;
    case "audit_empty":
      return zh
        ? "遭遇税务稽查！您当前金币为0金，未受损失。"
        : "Tax Audit! Your Gold balance was 0g, so nothing was seized.";
    case "order_filled":
      return zh
        ? `完成${tPort(p.port)}订单：${tSignedGold(p.netGold)}，+${p.totalRep}声望${p.fallback ? "（已集齐全部遗物，额外+35声望）" : ""}。`
        : `Filled order at ${tPort(p.port)}: ${tSignedGold(p.netGold)}, +${p.totalRep} Renown${p.fallback ? " (35 bonus, all Relics owned)" : ""}.`;
    case "artisan_crafted":
      return zh
        ? `${tArtisanTypeTitle(p.type)}制作完成：${tGood(p.task)}×${p.amt}。`
        : `${tArtisanTypeTitle(p.type)} crafted ${p.amt}× ${tGood(p.task)}.`;
    case "artisan_promoted":
      return zh
        ? `${tArtisanTypeTitle(p.type)}晋升为熟练。`
        : `${tArtisanTypeTitle(p.type)} promoted to Skilled.`;
    case "paid_wages":
      return zh
        ? `支付工匠工资：${tGold(p.total)}。`
        : `Paid Artisan wages: ${p.total}g.`;
    case "wages_failed":
      return zh ? "金币不足以支付工匠工资。" : "Unable to pay Artisan wages.";
    case "paid_maint":
      return zh
        ? `缴纳船只维护费：${tGold(p.cost)}。`
        : `Paid Ship upkeep: ${p.cost}g.`;
    case "bankrupt":
      return zh
        ? "资金耗尽，船队宣告破产。"
        : "Funds depleted. Fleet declared bankrupt.";
    case "shipyard_open":
      return zh ? `第${p.round}回合 · 船坞` : `Round ${p.round} · Shipyard`;
    case "ship_upgraded":
      return zh
        ? `花费${tGold(p.cost)}将旗舰升级至${tHullLevel(p.level)}。`
        : `Flagship upgraded to ${tHullLevel(p.level)} for ${p.cost}g.`;
    case "mod_swapped": {
      const oldM = tModule(MODULES.find((m) => m.id === p.oldId));
      const newM = tModule(MODULES.find((m) => m.id === p.newId));
      return zh
        ? `已将${oldM ? oldM.name : p.oldId}替换为${newM ? newM.name : p.newId}。`
        : `Swapped ${oldM ? oldM.name : p.oldId} for ${newM ? newM.name : p.newId}.`;
    }
    case "mod_installed": {
      const newM = tModule(MODULES.find((m) => m.id === p.modId));
      return zh
        ? `已安装船舶模块：${newM ? newM.name : p.modId}。`
        : `Installed ${newM ? newM.name : p.modId}.`;
    }
    case "tax_paid":
      return zh ? `缴纳所得税${tGold(p.tax)}。` : `Paid ${p.tax}g Income tax.`;
    case "tax_partial":
      return zh
        ? `实缴所得税${tGold(p.paid)}（应缴${tGold(p.tax)}）。`
        : `Paid ${p.paid}g of ${p.tax}g Income tax.`;
    case "tax_empty":
      return zh
        ? `应缴所得税${tGold(p.tax)}，但当前金币余额为0金。`
        : `${p.tax}g Income tax due, but your Gold balance is 0g.`;
    case "milestone_relic": {
      const r = tRelic(p.relicId);
      return zh
        ? `里程碑遗物：${r ? r.name : p.relicId}。`
        : `Milestone Relic: ${r ? r.name : p.relicId}.`;
    }
    case "milestone_rep":
      return zh
        ? "里程碑遗物：已集齐全部遗物，改为获得35声望。"
        : "Milestone Relic: all Relics owned, gained 35 Renown.";
    case "endgame_win":
      return zh
        ? `顺利完成全部${p.maxRounds}个回合！最终声望：${p.score}。`
        : `Completed all ${p.maxRounds} rounds! Renown: ${p.score}.`;
    case "cleanse_bane": {
      const b = tBane(p.baneId);
      return zh
        ? `在船坞花费${tGoldWord(p.cost)}清除了${b ? b.name : p.baneId}。`
        : `Cleansed ${b ? b.name : p.baneId} at the Shipyard for ${p.cost} Gold.`;
    }
    case "rank_up":
      return p.unlockNames && p.unlockNames.length
        ? t("toast_rank_unlock", {
            rank: p.rank,
            names: tJoin(
              p.unlockNames.map((x) => {
                const cap = CAPTAINS.find((c) => c.id === x);
                if (cap) return tCaptain(cap).name;
                const ship = SHIP_TYPES.find((s) => s.id === x);
                if (ship) return tShip(ship).name;
                return x;
              }),
            ),
          })
        : t("toast_rank_up", { rank: p.rank });
    case "xp_gain": {
      const reasonMap = {
        Order: zh ? "普通订单" : "Order",
        "Elite Order": zh ? "精英订单" : "Elite Order",
        "Voyage Experience": zh ? "航行历练" : "Voyage Experience",
        "Grand Voyage Victory": zh ? "八海凯旋" : "Grand Voyage Victory",
      };
      let rText = reasonMap[p.reason] || p.reason;
      if (p.reason === "voyage_cleared") {
        rText = zh ? `完成第${p.round}回合` : `Round ${p.round} cleared`;
      }
      return zh ? `+${p.amount}经验（${rText}）` : `+${p.amount} XP (${rText})`;
    }
    case "saved_local":
      return zh ? "已保存本地航程存档。" : "Voyage saved locally.";
    case "resumed_local":
      return zh ? "已读取本地航程存档。" : "Resumed saved voyage.";
    case "mp_started":
      return zh
        ? `多人对局已开始（${p.mode === "duel" ? "双人对决" : p.name}）。`
        : `Co-op match started (${p.mode === "duel" ? "Duel" : p.name}).`;
    case "gold_pay_in":
    case "gold_pay_out":
    case "gold_lend_in":
    case "gold_lend_out":
    case "gold_repay_in":
    case "gold_repay_out":
      return t(entry.key, { name: p.name, gold: tGoldWord(p.amount) });
    default:
      return String(p.fallback || entry.key);
  }
}

function tEventOutcomeText(p) {
  if (!p) return "";
  if (typeof p === "string") return p;
  if (!p.key) return p.text || "";
  const params = { ...(p.params || {}) };
  if (params.relicId) {
    const r = tRelic(params.relicId);
    params.relic = r ? r.name : params.relicId;
  }
  if (params.good) params.good = tGood(params.good);
  return t(p.key, params);
}

function tEventDeltaText(d) {
  if (!d) return "";
  if (d.kind === "gold") return tSignedGold(d.amount);
  if (d.kind === "rep")
    return isZh()
      ? `${d.amount > 0 ? "+" : ""}${d.amount}声望`
      : `${d.amount > 0 ? "+" : ""}${d.amount} Renown`;
  if (d.kind === "good")
    return `${d.amount > 0 ? "+" : ""}${d.amount}${isZh() ? "" : " "}${tGoodShort(d.good)}`;
  if (d.kind === "weaver") return t("ev_plus_weaver");
  if (d.kind === "intel") return t("ev_guar_order");
  if (d.kind === "relic") {
    const r = tRelic(d.relicId);
    return t("ev_relic_delta", { name: r ? r.name : d.relicId });
  }
  if (d.kind === "bane") {
    const b = tBane(d.baneId);
    return t("ev_bane_delta", { name: b ? b.name : d.baneId });
  }
  if (d.kind === "none") return t("ev_no_change");
  return d.text || "";
}

function tLossReason(lr) {
  if (!lr) return "";
  if (typeof lr === "string") return lr;
  const zh = isZh();
  if (lr.cause === "wages") {
    return zh
      ? `船队进港时仅剩${tGold(lr.money)}，不足以支付工匠工资${tGold(lr.wagesDue)}。`
      : `Your fleet reached dock with ${lr.money}g, but Artisan wages due totaled ${lr.wagesDue}g.`;
  }
  if (lr.cause === "zero_after_wages") {
    if (lr.workerWages > 0) {
      return zh
        ? `支付工匠工资${tGold(lr.workerWages)}后金币耗尽。`
        : `Artisan wages of ${lr.workerWages}g used the last gold in your balance.`;
    }
    return zh
      ? `旗舰进港时金币为0金，仍欠船只维护费${tGold(lr.maintDue)}。`
      : `Your Flagship reached dock with 0g Gold and ${lr.maintDue}g in Ship upkeep due.`;
  }
  return zh
    ? `船只维护费为${tGold(lr.maintDue)}，支付工资后仅余${tGold(lr.money)}。`
    : `Ship upkeep was ${lr.maintDue}g, but only ${lr.money}g remained after wages.`;
}

function hydrateStaticLang() {
  if (typeof document === "undefined") return;
  if (document.documentElement) {
    document.documentElement.lang = isZh() ? "zh-CN" : "en";
  }
  document.title = t("app_title");
  const setText = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  };
  const setAttr = (id, attr, key) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, t(key));
  };
  setText("skip-link-text", "skip_link");
  setText("brand-name-text", "brand_name");
  setText("brand-sub-text", "brand_sub");
  setText("ship-btn-label", "ship_btn");
  setText("chat-btn-label", "chat_btn");
  setText("save-btn-label", "save_btn");
  setText("lang-btn-label", "lang_toggle_label");
  setAttr("btn-chat-drawer", "title", "chat_open_aria");
  setAttr("btn-chat-drawer", "aria-label", "chat_open_aria");
  setAttr("btn-lang", "title", "lang_toggle_title");
  setAttr("btn-lang", "aria-label", "lang_toggle_title");
  setAttr("btn-save", "title", "save_tip");
  setAttr("btn-save", "aria-label", "save_tip");
  setAttr("btn-more", "title", "more_options");
  setAttr("btn-more", "aria-label", "more_options");
  setAttr("btn-ship-drawer", "aria-label", "rail_ship_drawer_title");
  setAttr("header-stepper", "aria-label", "aria_voyage_progress");
  setAttr("topbar-hud", "aria-label", "aria_hud_summary");
  setAttr("overflow-menu", "aria-label", "aria_game_menu");
  setAttr("captain-rail", "aria-label", "aria_ship_ledger");
  setAttr("control-panel", "aria-label", "aria_stage_action");
  setText("menu-lbl-explore", "menu_explore");
  setText("menu-rank-label", "menu_rank_trophies");
  setText("menu-manual-label", "menu_manual");
  setText("menu-tips-label", "menu_tips");
  setText("menu-tour-label", "menu_tour");
  setText("menu-record-label", "menu_record");
  setText("menu-lbl-voyage", "menu_voyage");
  setText("menu-save-label", "menu_save");
  setText("menu-log-label", "menu_log");
  setText("menu-lang-label", "menu_lang_switch");
  setText("menu-lbl-session", "menu_session");
  setText("menu-logout-label", "menu_sign_out");
}

function setLang(lang, silent = false) {
  const next = lang === "zh" ? "zh" : "en";
  _currentLang = next;
  try {
    localStorage.setItem("portmasters_lang", next);
  } catch {}
  hydrateStaticLang();
  const toastRoot = document.getElementById("toast-root");
  if (toastRoot) toastRoot.innerHTML = "";
  if (typeof rebuildLogs === "function") rebuildLogs();
  if (typeof render === "function") render();
  if (typeof renderInviteBanners === "function") renderInviteBanners();
  if (typeof refreshOpenOverlayOnLangChange === "function") {
    refreshOpenOverlayOnLangChange();
  }
  if (typeof refreshOpenChatOnLangChange === "function") {
    refreshOpenChatOnLangChange();
  }
  if (!silent && typeof showToast === "function") {
    showToast(t("toast_lang_switched"), "teal");
  }
}

function toggleLang() {
  setLang(isZh() ? "en" : "zh");
}
