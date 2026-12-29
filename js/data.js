/* ข้อมูลเกม: ไอเทม ด่าน ข้อความ — แก้ตัวเลขความยาก/คะแนนได้ที่ไฟล์นี้ */
(function (G) {
  'use strict';

  G.PENALTY = -10;

  // ของถูกระเบียบ
  G.GOOD = {
    shirt:    { name: 'เสื้อนิสิต',            pts: 10, slot: 'top',    level: 1 },
    pin:      { name: 'เข็มกลัดตรามหาลัย',     pts: 5,  slot: 'pin',    level: 1 },
    slacks:   { name: 'กาง⁠เกง​ส⁠แล็ค',           pts: 10, slot: 'bottom', level: 2, only: 'm' },
    skirt:    { name: 'กระโปรงนิสิต',          pts: 10, slot: 'bottom', level: 2, only: 'f' },
    belt:     { name: 'เข็มขัด',               pts: 10, slot: 'belt',   level: 2 },
    shoes:    { name: 'รองเท้าหนังหุ้มส้น',    pts: 10, slot: 'shoes',  level: 3 },
    tie:      { name: 'เนคไท',                 pts: 5,  slot: 'acc',    level: 3, only: 'm' },
    tungting: { name: 'ตุ้งติ้ง',              pts: 5,  slot: 'acc',    level: 3, only: 'f' }
  };

  // ของผิดระเบียบ (variant 0 = สีปกติ, 1 = สีเลียนแบบของถูก)
  G.BAD = {
    tshirt: {
      name: 'เสื้อยืด', slot: 'top', twin: 'shirt',
      why: ['เสื้อยืดไม่มีปกและไม่มีกระดุมหน้า จึงไม่ใช่เสื้อนิสิต',
            'ถึงจะสีขาวเหมือนกัน แต่คอกลมและไม่มีกระดุม ก็ยังเป็นเสื้อยืด']
    },
    jeans: {
      name: 'กางเกงยีนส์', slot: 'bottom', twin: 'bottom',
      why: ['ยีนส์เป็นผ้าลำลอง ต้องใส่กาง⁠เกง​ส⁠แล็คหรือกระโปรงนิสิตสีสุภาพ',
            'ยีนส์สีดำก็ยังเป็นยีนส์ สังเกตตะเข็บด้ายสีส้มกับรอยขาดที่เข่า']
    },
    flipflop: {
      name: 'รองเท้าแตะ', slot: 'shoes', twin: 'shoes',
      why: ['รองเท้าแตะเปิดหน้าเท้าและไม่หุ้มส้น ต้องใส่รองเท้าหนังหุ้มส้น',
            'แตะสีดำก็ไม่ใช่รองเท้าหนัง สังเกตสายคีบกับหน้าเท้าที่เปิด']
    }
  };

  G.goodFor = function (key, gender) {
    if (key === 'bottom') return gender === 'm' ? 'slacks' : 'skirt';
    if (key === 'acc') return gender === 'm' ? 'tie' : 'tungting';
    return key;
  };

  // บทบาทภาพลวงตา (ข้อความเตือนบนจอ)
  G.ILLUSIONS = {
    wave:    'ไอแดด! ภาพทั้งจอกำลังบิด',
    fog:     'หมอกลง! ของจะโผล่มาใกล้ ๆ',
    dark:    'ไฟดับ! เห็นแค่รอบตัว',
    spiral:  'เกลียวหลอกตา! มองที่พื้นไว้',
    reverse: 'ฉากวิ่งถอยหลัง! แต่คุณยังวิ่งหน้า'
  };

  /* speed = พิกเซล/วินาที ตอนเริ่ม → ตอนจบด่าน, gap = ระยะห่างระหว่างชุดของ (วินาที)
     w = น้ำหนักสุ่มรูปแบบ, twin = โอกาสเจอสีเลียนแบบ, disguise = โอกาสแปลงร่าง
     events = [ชนิด, เริ่ม, นานกี่วินาที] */
  G.LEVELS = [
    {
      name: 'ประตูมหาลัย', when: 'เช้าตรู่', theme: 'dawn',
      time: 40, target: 60, star3: 95, speed: [112, 128], gap: 1.5,
      goods: ['shirt', 'pin', 'shirt'], bads: ['tshirt'],
      w: { low: 4, mid: 4, badLow: 3, badMid: 1, midOver: 2 },
      twin: 0, disguise: 0, pulse: 0, rim: true, bob: 0, events: [],
      tip: 'ฟองชมพูมีเลขคะแนนคือของถูก ฟองแดงมีขีดพาดคือของผิด',
      newThing: 'ฝึกจังหวะกระโดด'
    },
    {
      name: 'ถนนหน้าคณะ', when: 'สาย', theme: 'noon',
      time: 45, target: 90, star3: 145, speed: [128, 148], gap: 1.36,
      goods: ['bottom', 'belt', 'shirt'], bads: ['tshirt', 'jeans'],
      w: { low: 3, mid: 3, high: 4, badLow: 3, badMid: 2, midOver: 3, highOver: 2 },
      twin: 0.45, disguise: 0, pulse: 0, rim: true, bob: 1, events: [],
      tip: 'มีของสีเลียนแบบ: เสื้อยืดขาวกับยีนส์ดำ ดูปก กระดุม และตะเข็บให้ดี',
      newThing: 'ฟองลอยสูง ต้องกระโดดสองชั้น'
    },
    {
      name: 'ตลาดหน้ามอ', when: 'เที่ยง', theme: 'market',
      time: 50, target: 110, star3: 170, speed: [142, 164], gap: 1.26,
      goods: ['shoes', 'acc', 'shoes', 'belt'], bads: ['flipflop', 'tshirt', 'jeans'],
      w: { low: 3, mid: 3, high: 3, badLow: 2, badMid: 2, midOver: 3, highOver: 2, rack: 3, lowUnder: 2 },
      twin: 0.5, disguise: 0.45, pulse: 0, rim: false, bob: 1, events: [['wave', 28, 7]],
      tip: 'ของที่กะพริบคือของแปลงร่าง พอเข้าใกล้จะกลายเป็นของผิด และจะไม่มีขีดแดงช่วยบอกแล้ว',
      newThing: 'ราวตากผ้า กองรองเท้าแตะ และของแปลงร่าง'
    },
    {
      name: 'ทุ่งนาหลังมอ', when: 'เย็น', theme: 'field',
      time: 55, target: 125, star3: 190, speed: [154, 180], gap: 1.18,
      goods: ['shirt', 'bottom', 'shoes', 'belt', 'acc', 'pin'], bads: ['tshirt', 'jeans', 'flipflop'],
      w: { low: 2, mid: 3, high: 3, badLow: 2, badMid: 2, midOver: 3, highOver: 2, rack: 3, lowUnder: 2, mirage: 5 },
      twin: 0.6, disguise: 0.5, pulse: 0.3, rim: false, bob: 1,
      events: [['wave', 10, 8], ['fog', 24, 10], ['wave', 42, 8]],
      tip: 'เจอของเหมือนกัน 3 ชิ้น มีชิ้นจริงชิ้นเดียว ชิ้นหลอกจะจางและสั่น',
      newThing: 'ภาพมายาสามชิ้น ไอแดด และหมอก'
    },
    {
      name: 'หอประชุมยามค่ำ', when: 'กลางคืน', theme: 'night',
      time: 60, target: 160, star3: 240, speed: [166, 196], gap: 1.1,
      goods: ['shirt', 'bottom', 'shoes', 'belt', 'acc', 'pin'], bads: ['tshirt', 'jeans', 'flipflop'],
      w: { low: 2, mid: 3, high: 3, badLow: 2, badMid: 2, midOver: 3, highOver: 3, rack: 4, lowUnder: 2, mirage: 4 },
      twin: 0.7, disguise: 0.6, pulse: 0.5, rim: false, bob: 1,
      events: [['spiral', 7, 9], ['dark', 19, 9], ['reverse', 31, 7], ['spiral', 41, 7], ['dark', 50, 8]],
      tip: 'พื้นดูเอียงแต่จริง ๆ เรียบสนิท เชื่อจังหวะกระโดดของตัวเอง',
      newThing: 'รวมทุกกลลวง บวกไฟดับ เกลียวหลอกตา และฉากถอยหลัง'
    }
  ];
})(window.G = window.G || {});
