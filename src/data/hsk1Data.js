import { v4 as uuidv4 } from 'uuid';

export const HSK1_SETS = [
  // Topic 1: Pronouns & Numbers (Đại từ & Số đếm)
  {
    id: uuidv4(),
    title: "HSK 1: Đại từ & Số đếm",
    cards: [
      { id: uuidv4(), term: "我", definition: "(wǒ) Tôi, tớ, mình" },
      { id: uuidv4(), term: "你", definition: "(nǐ) Bạn, cậu, anh, chị" },
      { id: uuidv4(), term: "他", definition: "(tā) Anh ấy, cậu ấy" },
      { id: uuidv4(), term: "她", definition: "(tā) Cô ấy, chị ấy" },
      { id: uuidv4(), term: "我们", definition: "(wǒmen) Chúng tôi, chúng ta" },
      { id: uuidv4(), term: "这", definition: "(zhè) Đây, này" },
      { id: uuidv4(), term: "那", definition: "(nà) Đó, kia" },
      { id: uuidv4(), term: "哪", definition: "(nǎ) Nào, đâu" },
      { id: uuidv4(), term: "谁", definition: "(shéi) Ai" },
      { id: uuidv4(), term: "什么", definition: "(shénme) Cái gì" },
      { id: uuidv4(), term: "多少", definition: "(duōshao) Bao nhiêu" },
      { id: uuidv4(), term: "几", definition: "(jǐ) Mấy, vài" },
      { id: uuidv4(), term: "怎么", definition: "(zěnme) Làm sao, thế nào" },
      { id: uuidv4(), term: "怎么样", definition: "(zěnmeyàng) Như thế nào, ra sao" },
      { id: uuidv4(), term: "一", definition: "(yī) Một" },
      { id: uuidv4(), term: "二", definition: "(èr) Hai" },
      { id: uuidv4(), term: "三", definition: "(sān) Ba" },
      { id: uuidv4(), term: "四", definition: "(sì) Bốn" },
      { id: uuidv4(), term: "五", definition: "(wǔ) Năm" },
      { id: uuidv4(), term: "六", definition: "(liù) Sáu" },
      { id: uuidv4(), term: "七", definition: "(qī) Bảy" },
      { id: uuidv4(), term: "八", definition: "(bā) Tám" },
      { id: uuidv4(), term: "九", definition: "(jiǔ) Chín" },
      { id: uuidv4(), term: "十", definition: "(shí) Mười" },
      { id: uuidv4(), term: "零", definition: "(líng) Số không" }
    ]
  },
  // Topic 2: Time, Directions & Places (Thời gian, Phương hướng & Địa điểm)
  {
    id: uuidv4(),
    title: "HSK 1: Thời gian & Địa điểm",
    cards: [
      { id: uuidv4(), term: "现在", definition: "(xiànzài) Hiện tại, bây giờ" },
      { id: uuidv4(), term: "点", definition: "(diǎn) Giờ" },
      { id: uuidv4(), term: "分", definition: "(fēn) Phút" },
      { id: uuidv4(), term: "年", definition: "(nián) Năm" },
      { id: uuidv4(), term: "月", definition: "(yuè) Tháng" },
      { id: uuidv4(), term: "日", definition: "(rì) Ngày" },
      { id: uuidv4(), term: "星期", definition: "(xīngqī) Tuần, thứ" },
      { id: uuidv4(), term: "昨天", definition: "(zuótiān) Hôm qua" },
      { id: uuidv4(), term: "今天", definition: "(jīntiān) Hôm nay" },
      { id: uuidv4(), term: "明天", definition: "(míngtiān) Ngày mai" },
      { id: uuidv4(), term: "上午", definition: "(shàngwǔ) Buổi sáng" },
      { id: uuidv4(), term: "中午", definition: "(zhōngwǔ) Buổi trưa" },
      { id: uuidv4(), term: "下午", definition: "(xiàwǔ) Buổi chiều" },
      { id: uuidv4(), term: "时候", definition: "(shíhou) Lúc, khi" },
      { id: uuidv4(), term: "上", definition: "(shàng) Trên, lên" },
      { id: uuidv4(), term: "下", definition: "(xià) Dưới, xuống" },
      { id: uuidv4(), term: "前", definition: "(qián) Trước" },
      { id: uuidv4(), term: "后", definition: "(hòu) Sau" },
      { id: uuidv4(), term: "里", definition: "(lǐ) Trong, bên trong" },
      { id: uuidv4(), term: "家", definition: "(jiā) Nhà, gia đình" },
      { id: uuidv4(), term: "学校", definition: "(xuéxiào) Trường học" },
      { id: uuidv4(), term: "饭店", definition: "(fàndiàn) Nhà hàng, khách sạn" },
      { id: uuidv4(), term: "商店", definition: "(shāngdiàn) Cửa hàng" },
      { id: uuidv4(), term: "医院", definition: "(yīyuàn) Bệnh viện" },
      { id: uuidv4(), term: "火车站", definition: "(huǒchēzhàn) Ga tàu hỏa" },
      { id: uuidv4(), term: "中国", definition: "(Zhōngguó) Trung Quốc" },
      { id: uuidv4(), term: "北京", definition: "(Běijīng) Bắc Kinh" }
    ]
  },
  // Topic 3: Family, People & Occupations (Gia đình, Người & Nghề nghiệp)
  {
    id: uuidv4(),
    title: "HSK 1: Người & Nghề nghiệp",
    cards: [
      { id: uuidv4(), term: "人", definition: "(rén) Người" },
      { id: uuidv4(), term: "名字", definition: "(míngzi) Tên" },
      { id: uuidv4(), term: "妈妈", definition: "(māma) Mẹ" },
      { id: uuidv4(), term: "爸爸", definition: "(bàba) Bố" },
      { id: uuidv4(), term: "儿子", definition: "(érzi) Con trai" },
      { id: uuidv4(), term: "女儿", definition: "(nǚ'ér) Con gái" },
      { id: uuidv4(), term: "朋友", definition: "(péngyou) Bạn bè" },
      { id: uuidv4(), term: "先生", definition: "(xiānsheng) Ông, ngài, chồng" },
      { id: uuidv4(), term: "小姐", definition: "(xiǎojiě) Cô, tiểu thư" },
      { id: uuidv4(), term: "老师", definition: "(lǎoshī) Giáo viên" },
      { id: uuidv4(), term: "学生", definition: "(xuésheng) Học sinh" },
      { id: uuidv4(), term: "同学", definition: "(tóngxué) Bạn học" },
      { id: uuidv4(), term: "医生", definition: "(yīshēng) Bác sĩ" }
    ]
  },
  // Topic 4: Verbs & Daily Activities (Động từ & Hoạt động)
  {
    id: uuidv4(),
    title: "HSK 1: Động từ & Hoạt động",
    cards: [
      { id: uuidv4(), term: "做", definition: "(zuò) Làm" },
      { id: uuidv4(), term: "是", definition: "(shì) Là" },
      { id: uuidv4(), term: "有", definition: "(yǒu) Có" },
      { id: uuidv4(), term: "看", definition: "(kàn) Nhìn, xem, đọc" },
      { id: uuidv4(), term: "听", definition: "(tīng) Nghe" },
      { id: uuidv4(), term: "说", definition: "(shuō) Nói" },
      { id: uuidv4(), term: "读", definition: "(dú) Đọc" },
      { id: uuidv4(), term: "写", definition: "(xiě) Viết" },
      { id: uuidv4(), term: "看见", definition: "(kànjiàn) Nhìn thấy" },
      { id: uuidv4(), term: "叫", definition: "(jiào) Gọi, tên là" },
      { id: uuidv4(), term: "来", definition: "(lái) Đến" },
      { id: uuidv4(), term: "回", definition: "(huí) Về" },
      { id: uuidv4(), term: "去", definition: "(qù) Đi" },
      { id: uuidv4(), term: "吃", definition: "(chī) Ăn" },
      { id: uuidv4(), term: "喝", definition: "(hē) Uống" },
      { id: uuidv4(), term: "睡觉", definition: "(shuìjiào) Ngủ" },
      { id: uuidv4(), term: "打电话", definition: "(dǎ diànhuà) Gọi điện thoại" },
      { id: uuidv4(), term: "买", definition: "(mǎi) Mua" },
      { id: uuidv4(), term: "开", definition: "(kāi) Mở, lái (xe)" },
      { id: uuidv4(), term: "坐", definition: "(zuò) Ngồi" },
      { id: uuidv4(), term: "住", definition: "(zhù) Sống, ở" },
      { id: uuidv4(), term: "学习", definition: "(xuéxí) Học tập" },
      { id: uuidv4(), term: "工作", definition: "(gōngzuò) Làm việc" },
      { id: uuidv4(), term: "下雨", definition: "(xià yǔ) Mưa" },
      { id: uuidv4(), term: "爱", definition: "(ài) Yêu" },
      { id: uuidv4(), term: "喜欢", definition: "(xǐhuan) Thích" },
      { id: uuidv4(), term: "想", definition: "(xiǎng) Muốn, nhớ, nghĩ" },
      { id: uuidv4(), term: "认识", definition: "(rènshi) Quen biết" },
      { id: uuidv4(), term: "会", definition: "(huì) Biết, sẽ" },
      { id: uuidv4(), term: "能", definition: "(néng) Có thể" }
    ]
  },
  // Topic 5: Objects, Food & Nature (Đồ vật, Thức ăn & Tự nhiên)
  {
    id: uuidv4(),
    title: "HSK 1: Đồ vật & Thức ăn",
    cards: [
      { id: uuidv4(), term: "东西", definition: "(dōngxi) Đồ vật" },
      { id: uuidv4(), term: "钱", definition: "(qián) Tiền" },
      { id: uuidv4(), term: "水", definition: "(shuǐ) Nước" },
      { id: uuidv4(), term: "茶", definition: "(chá) Trà" },
      { id: uuidv4(), term: "米饭", definition: "(mǐfàn) Cơm" },
      { id: uuidv4(), term: "菜", definition: "(cài) Món ăn, rau" },
      { id: uuidv4(), term: "水果", definition: "(shuǐguǒ) Trái cây" },
      { id: uuidv4(), term: "苹果", definition: "(píngguǒ) Táo" },
      { id: uuidv4(), term: "杯子", definition: "(bēizi) Cái cốc" },
      { id: uuidv4(), term: "衣服", definition: "(yīfu) Quần áo" },
      { id: uuidv4(), term: "书", definition: "(shū) Sách" },
      { id: uuidv4(), term: "桌子", definition: "(zhuōzi) Cái bàn" },
      { id: uuidv4(), term: "椅子", definition: "(yǐzi) Cái ghế" },
      { id: uuidv4(), term: "电视", definition: "(diànshì) Ti vi" },
      { id: uuidv4(), term: "电脑", definition: "(diànnǎo) Máy tính" },
      { id: uuidv4(), term: "电影", definition: "(diànyǐng) Phim" },
      { id: uuidv4(), term: "天气", definition: "(tiānqì) Thời tiết" },
      { id: uuidv4(), term: "猫", definition: "(māo) Mèo" },
      { id: uuidv4(), term: "狗", definition: "(gǒu) Chó" },
      { id: uuidv4(), term: "飞机", definition: "(fēijī) Máy bay" },
      { id: uuidv4(), term: "出租车", definition: "(chūzūchē) Taxi" }
    ]
  },
  // Topic 6: Adjectives, Adverbs & Grammar (Tính từ, Phó từ & Ngữ pháp)
  {
    id: uuidv4(),
    title: "HSK 1: Tính từ & Ngữ pháp",
    cards: [
      { id: uuidv4(), term: "好", definition: "(hǎo) Tốt, khỏe" },
      { id: uuidv4(), term: "大", definition: "(dà) To, lớn" },
      { id: uuidv4(), term: "小", definition: "(xiǎo) Nhỏ, bé" },
      { id: uuidv4(), term: "多", definition: "(duō) Nhiều" },
      { id: uuidv4(), term: "少", definition: "(shǎo) Ít" },
      { id: uuidv4(), term: "冷", definition: "(lěng) Lạnh" },
      { id: uuidv4(), term: "热", definition: "(rè) Nóng" },
      { id: uuidv4(), term: "高兴", definition: "(gāoxìng) Vui vẻ" },
      { id: uuidv4(), term: "漂亮", definition: "(piàoliang) Xinh đẹp" },
      { id: uuidv4(), term: "不", definition: "(bù) Không" },
      { id: uuidv4(), term: "没", definition: "(méi) Không (có)" },
      { id: uuidv4(), term: "很", definition: "(hěn) Rất" },
      { id: uuidv4(), term: "太", definition: "(tài) Quá, lắm" },
      { id: uuidv4(), term: "都", definition: "(dōu) Đều" },
      { id: uuidv4(), term: "和", definition: "(hé) Và" },
      { id: uuidv4(), term: "在", definition: "(zài) Ở, đang" },
      { id: uuidv4(), term: "的", definition: "(de) Của (trợ từ sở hữu)" },
      { id: uuidv4(), term: "了", definition: "(le) Rồi (trợ từ hoàn thành)" },
      { id: uuidv4(), term: "吗", definition: "(ma) Không? (trợ từ nghi vấn)" },
      { id: uuidv4(), term: "呢", definition: "(ne) Còn... thì sao?" },
      { id: uuidv4(), term: "喂", definition: "(wèi) A lô" },
      { id: uuidv4(), term: "谢谢", definition: "(xièxie) Cảm ơn" },
      { id: uuidv4(), term: "不客气", definition: "(bú kèqi) Đừng khách sáo" },
      { id: uuidv4(), term: "再见", definition: "(zàijiàn) Tạm biệt" },
      { id: uuidv4(), term: "对不起", definition: "(duìbuqǐ) Xin lỗi" },
      { id: uuidv4(), term: "没关系", definition: "(méi guānxi) Không sao đâu" }
    ]
  }
];

export const HSK1_FOLDER = {
  id: uuidv4(),
  title: "Luyện thi HSK 1 (Full 150 từ)",
  description: "Bộ từ vựng HSK 1 đầy đủ (150 từ) chia theo 6 chủ đề chi tiết",
  setIds: HSK1_SETS.map(set => set.id)
};
