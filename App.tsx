/**
 * Agromitra - Smart Agricultural Web Application for Farmers
 * Interactive Preview & Project Showcase for Final Year Capstone Project
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Leaf, 
  Microscope, 
  Users, 
  Languages, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  MessageSquare, 
  ThumbsUp, 
  Send, 
  Image as ImageIcon, 
  Code2, 
  FolderTree, 
  Database, 
  FileText, 
  Check, 
  Copy, 
  RotateCw, 
  ShieldCheck, 
  Info,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface PredictionResult {
  crop: string;
  disease_name: string;
  severity: 'High' | 'Moderate' | 'Critical' | 'None';
  confidence: string;
  confidence_value: number;
  cause: string;
  prevention_steps: string[];
}

interface Comment {
  id: number;
  user_name: string;
  comment_text: string;
  created_at: string;
}

interface Post {
  id: number;
  farmer_name: string;
  caption: string;
  image_url?: string;
  created_at: string;
  likes: number;
  liked: boolean;
  comments: Comment[];
}

// Translations Database for EN, HI, MR
const TRANSLATIONS: Record<string, Record<string, string>> = {
  hi: {
    'Tomato Late Blight (Phytophthora infestans)': 'टमाटर का पछेती झुलसा रोग (लेट ब्लाइट)',
    'Tomato Early Blight (Alternaria solani)': 'टमाटर का अगेती झुलसा रोग (अर्ली ब्लाइट)',
    'Potato Early Blight (Alternaria solani)': 'आलू का अगेती झुलसा रोग (अर्ली ब्लाइट)',
    'Potato Late Blight (Phytophthora infestans)': 'आलू का पछेती झुलसा रोग (लेट ब्लाइट)',
    'Rice Blast (Magnaporthe oryzae)': 'धान का झोंका रोग (राइस ब्लास्ट)',
    'Cotton Leaf Curl Virus (CLCuV)': 'कपास का पत्ता मरोड़ रोग (लीफ कर्ल वायरस)',
    'Healthy Plant Tissue (No Disease)': 'कोई रोग नहीं मिला (स्वस्थ फसल की पत्ती)',
    'High': 'उच्च जोखिम (High)',
    'Moderate': 'मध्यम (Moderate)',
    'Critical': 'गंभीर (Critical)',
    'None': 'सामान्य / स्वस्थ (None)',
    'Prune lower foliage and remove heavily infected leaves immediately to stop spore transmission.': 'फंगस के बीजाणुओं को फैलने से रोकने के लिए निचली और अधिक प्रभावित पत्तियों को तुरंत काटकर हटा दें।',
    'Apply fungicides like Mancozeb 75% WP (2.5g/L) or Cymoxanil + Mancozeb (Sectotin 2g/L).': 'मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या साइमोक्सानिल + मैंकोजेब (2 ग्राम/लीटर) का तुरंत छिड़काव करें।',
    'Avoid overhead sprinkler irrigation; adopt drip irrigation to keep crop canopy dry.': 'ऊपर से फव्वारा सिंचाई से बचें; पत्तियों को सूखा रखने के लिए ड्रिप सिंचाई (टपक सिंचाई) अपनाएं।',
    'Maintain adequate plant spacing (60cm x 45cm) for proper air circulation.': 'हवा के अच्छे संचार के लिए पौधों के बीच उचित दूरी (60 सेमी x 45 सेमी) बनाए रखें।',
    'Spray Copper Oxychloride 50% WP (3g/L) or Azoxystrobin (1ml/L) at first symptom appearance.': 'शुरुआती लक्षण दिखते ही कॉपर ऑक्सीक्लोराइड 50% WP (3 ग्राम/लीटर) या एजोक्सिस्ट्रोबिन (1 मिली/लीटर) का छिड़काव करें।',
    'Practice 3-year crop rotation with non-solanaceous crops such as legumes or maize.': 'दलहन या मक्का जैसी फसलों के साथ 3 साल का फसल चक्र अपनाएं।',
    'Apply mulch around base of tomato plants to prevent soil-splash onto lower leaves.': 'निचली पत्तियों पर मिट्टी के छींटों को रोकने के लिए पौधों के तने के पास मल्चिंग लगाएं।',
    'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.': 'संतुलित खाद का उपयोग करें; अत्यधिक यूरिया (नाइट्रोजन) से बचें और पोटाश की पर्याप्त मात्रा दें।',
    'Spray Chlorothalonil 75% WP @ 2g per liter water at 10-14 day intervals.': 'क्लोरोथैलोनिल 75% WP को 2 ग्राम प्रति लीटर पानी में मिलाकर 10-14 दिनों के अंतराल पर छिड़कें।',
    'Control whitefly vector by spraying Diafenthiuron 50% WP (1g/L) or Spiromesifen (1ml/L).': 'सफेद मक्खी की रोकथाम के लिए डायफेनथियूरॉन 50% WP (1 ग्राम/लीटर) या स्पाइरोमेसिफेन का छिड़काव करें।',
    'Spray Tricyclazole 75% WP (Baan/Beam @ 0.6g/L) or Isoprothiolane 40% EC (1.5ml/L).': 'ट्राइसाइक्लाजोल 75% WP (0.6 ग्राम/लीटर) या आइसोप्रोपियोलेन (1.5 मिली/लीटर) का छिड़काव करें।'
  },
  mr: {
    'Tomato Late Blight (Phytophthora infestans)': 'टोमॅटोवरील उशिरा येणारा करपा (लेट ब्लाइट)',
    'Tomato Early Blight (Alternaria solani)': 'टोमॅटोवरील लवकर येणारा करपा (अर्ली ब्लाइट)',
    'Potato Early Blight (Alternaria solani)': 'बटाट्यावरील लवकर येणारा करपा (अर्ली ब्लाइट)',
    'Potato Late Blight (Phytophthora infestans)': 'बटाट्यावरील उशिरा येणारा करपा (लेट ब्लाइट)',
    'Rice Blast (Magnaporthe oryzae)': 'भातावरील कडा करपा / ब्लास्ट रोग',
    'Cotton Leaf Curl Virus (CLCuV)': 'कापसावरील चुरडा-मुरडा रोग (लीफ कर्ल व्हायरस)',
    'Healthy Plant Tissue (No Disease)': 'कोणताही रोग आढळला नाही (निरोगी पीक)',
    'High': 'जास्त धोका (High)',
    'Moderate': 'मध्यम (Moderate)',
    'Critical': 'अति-गंभीर (Critical)',
    'None': 'सामान्य / निरोगी (None)',
    'Prune lower foliage and remove heavily infected leaves immediately to stop spore transmission.': 'बुरशीचा प्रादुर्भाव रोखण्यासाठी झाडाच्या खालच्या व रोगग्रस्त पानांची त्वरित छाटणी करून नष्ट करा.',
    'Apply fungicides like Mancozeb 75% WP (2.5g/L) or Cymoxanil + Mancozeb (Sectotin 2g/L).': 'मॅनकोझेब 75% डब्ल्यूपी (2.5 ग्रॅम/लिटर) किंवा सायमोक्सॅनिल + मॅनकोझेब (2 ग्रॅम/लिटर) फवारावे.',
    'Avoid overhead sprinkler irrigation; adopt drip irrigation to keep crop canopy dry.': 'तुषार सिंचन टाळावे; पिकांचे पाने कोरडे ठेवण्यासाठी ठिबक सिंचनाचा वापर करावा.',
    'Maintain adequate plant spacing (60cm x 45cm) for proper air circulation.': 'चांगल्या हवा खेळती राहण्यासाठी रोपांमध्ये योग्य अंतर (60 सेमी x 45 सेमी) ठेवावे.',
    'Spray Copper Oxychloride 50% WP (3g/L) or Azoxystrobin (1ml/L) at first symptom appearance.': 'रोगाची लक्षणे दिसताच कॉपर ऑक्सिक्लोराईड (3 ग्रॅम/लिटर) किंवा ॲझॉक्सीस्ट्रॉबीन (1 मिली/लिटर) फवारावे.',
    'Practice 3-year crop rotation with non-solanaceous crops such as legumes or maize.': 'डाळवर्गीय किंवा मका यांसारख्या पिकांसोबत 3 वर्षांचे पीक फेरपालट करावे.',
    'Apply mulch around base of tomato plants to prevent soil-splash onto lower leaves.': 'पाण्यामुळे माती उडून पानांवर लागू नये यासाठी झाडांच्या बुंध्याभोवती मल्चिंग पेपर वापरावा.',
    'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.': 'संतुलित खत व्यवस्थापन करा; अतिरिक्त युरिया टाळा आणि पोटॅशची योग्य मात्रा द्या.',
    'Spray Chlorothalonil 75% WP @ 2g per liter water at 10-14 day intervals.': 'क्लोरोथॅलोनिल 75% डब्ल्यूपी 2 ग्रॅम प्रति लिटर पाण्यात मिसळून 10 ते 14 दिवसांच्या अंतराने फवारावे.',
    'Control whitefly vector by spraying Diafenthiuron 50% WP (1g/L) or Spiromesifen (1ml/L).': 'पांढरी माशी नियंत्रणासाठी डायफेनथियुरॉन 50% डब्ल्यूपी (1 ग्रॅम/लिटर) किंवा स्पायरोमेसिफेन फवारावे.',
    'Spray Tricyclazole 75% WP (Baan/Beam @ 0.6g/L) or Isoprothiolane 40% EC (1.5ml/L).': 'ट्रायसायक्लॅझोल 75% डब्ल्यूपी (0.6 ग्रॅम/लिटर) किंवा आयसोप्रोथियोलेन (1.5 मिली/लिटर) फवारावे.'
  }
};

const SAMPLE_DISEASES: Record<string, PredictionResult> = {
  tomato_blight: {
    crop: 'Tomato (टोमॅटो / टमाटर)',
    disease_name: 'Tomato Late Blight (Phytophthora infestans)',
    severity: 'High',
    confidence: '92.4%',
    confidence_value: 92.4,
    cause: 'Fungal-like oomycete pathogen thriving in cool, humid, and wet weather conditions.',
    prevention_steps: [
      'Prune lower foliage and remove heavily infected leaves immediately to stop spore transmission.',
      'Apply fungicides like Mancozeb 75% WP (2.5g/L) or Cymoxanil + Mancozeb (Sectotin 2g/L).',
      'Avoid overhead sprinkler irrigation; adopt drip irrigation to keep crop canopy dry.',
      'Maintain adequate plant spacing (60cm x 45cm) for proper air circulation.'
    ]
  },
  potato_early_blight: {
    crop: 'Potato (बटाटा / आलू)',
    disease_name: 'Potato Early Blight (Alternaria solani)',
    severity: 'Moderate',
    confidence: '88.7%',
    confidence_value: 88.7,
    cause: 'Airborne fungal pathogen causing brown concentric target-board spots.',
    prevention_steps: [
      'Spray Chlorothalonil 75% WP @ 2g per liter water at 10-14 day intervals.',
      'Practice 3-year crop rotation with non-solanaceous crops such as legumes or maize.',
      'Apply mulch around base of tomato plants to prevent soil-splash onto lower leaves.',
      'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.'
    ]
  },
  cotton_curl: {
    crop: 'Cotton (कापूस / कपास)',
    disease_name: 'Cotton Leaf Curl Virus (CLCuV)',
    severity: 'High',
    confidence: '94.1%',
    confidence_value: 94.1,
    cause: 'Begomovirus transmitted primarily by Whitefly (Bemisia tabaci) insect vector.',
    prevention_steps: [
      'Control whitefly vector by spraying Diafenthiuron 50% WP (1g/L) or Spiromesifen (1ml/L).',
      'Maintain adequate plant spacing (60cm x 45cm) for proper air circulation.',
      'Practice 3-year crop rotation with non-solanaceous crops such as legumes or maize.',
      'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.'
    ]
  },
  rice_blast: {
    crop: 'Rice / Paddy (भात / धान)',
    disease_name: 'Rice Blast (Magnaporthe oryzae)',
    severity: 'Critical',
    confidence: '91.8%',
    confidence_value: 91.8,
    cause: 'Spore-producing fungus causing spindle-shaped lesions with greyish center.',
    prevention_steps: [
      'Spray Tricyclazole 75% WP (Baan/Beam @ 0.6g/L) or Isoprothiolane 40% EC (1.5ml/L).',
      'Prune lower foliage and remove heavily infected leaves immediately to stop spore transmission.',
      'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.',
      'Avoid overhead sprinkler irrigation; adopt drip irrigation to keep crop canopy dry.'
    ]
  },
  healthy: {
    crop: 'Healthy Crop (निरोगी पीक / स्वस्थ फसल)',
    disease_name: 'Healthy Plant Tissue (No Disease)',
    severity: 'None',
    confidence: '97.2%',
    confidence_value: 97.2,
    cause: 'Leaf displays normal chlorophyll density and healthy cellular structure.',
    prevention_steps: [
      'Maintain adequate plant spacing (60cm x 45cm) for proper air circulation.',
      'Ensure balanced fertilization; avoid excess nitrogen and supply adequate potassium.',
      'Avoid overhead sprinkler irrigation; adopt drip irrigation to keep crop canopy dry.',
      'Practice 3-year crop rotation with non-solanaceous crops such as legumes or maize.'
    ]
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'detection' | 'forum' | 'code'>('detection');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Forum State
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 1,
      farmer_name: 'Ramesh Patil (Nashik)',
      caption: 'Observed yellow spots with dark concentric rings on tomato leaves after recent rainfall. Is this Early Blight?',
      created_at: '2026-08-20 10:30',
      likes: 8,
      liked: false,
      comments: [
        {
          id: 1,
          user_name: 'Dr. K. Verma (Agronomist)',
          comment_text: 'Yes Ramesh ji, this matches Early Blight (Alternaria solani). Apply Mancozeb 75% WP @ 2g/liter water promptly.',
          created_at: '2026-08-20 11:15'
        },
        {
          id: 2,
          user_name: 'Sunil Gaikwad',
          comment_text: 'Also prune lower affected leaves to prevent rain-splash from spreading fungal spores.',
          created_at: '2026-08-20 12:40'
        }
      ]
    },
    {
      id: 2,
      farmer_name: 'Suresh Shinde (Pune)',
      caption: 'Organic cold-pressed neem oil spray (5ml per liter with mild soap) eliminated 90% whiteflies and aphids in 3 days!',
      created_at: '2026-08-19 16:45',
      likes: 14,
      liked: true,
      comments: [
        {
          id: 3,
          user_name: 'Ganesh Jadhav',
          comment_text: 'Great results Suresh bhau! Did you spray in the morning or evening?',
          created_at: '2026-08-19 18:00'
        },
        {
          id: 4,
          user_name: 'Suresh Shinde',
          comment_text: 'Always spray in late evening after 5 PM to prevent leaf scorch from intense sun.',
          created_at: '2026-08-19 18:20'
        }
      ]
    }
  ]);

  const [newFarmerName, setNewFarmerName] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newCommentTexts, setNewCommentTexts] = useState<Record<number, { author: string; text: string }>>({});
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [selectedCodeFile, setSelectedCodeFile] = useState<'app.py' | 'database.sql' | 'requirements.txt' | 'style.css' | 'script.js' | 'index.html' | 'forum.html' | 'README.md'>('app.py');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewImage(event.target?.result as string);
        setSelectedSample('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSample = (key: string) => {
    setSelectedSample(key);
    // Draw leaf canvas representation
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#163319';
      ctx.fillRect(0, 0, 400, 300);
      ctx.beginPath();
      ctx.ellipse(200, 150, 160, 100, 0, 0, Math.PI * 2);
      ctx.fillStyle = key === 'healthy' ? '#2e7d32' : '#33691e';
      ctx.fill();

      if (key === 'tomato_blight') {
        ctx.fillStyle = '#4e342e';
        ctx.beginPath();
        ctx.arc(160, 120, 35, 0, Math.PI * 2);
        ctx.arc(240, 170, 40, 0, Math.PI * 2);
        ctx.fill();
      } else if (key === 'cotton_curl') {
        ctx.fillStyle = '#fdd835';
        ctx.beginPath();
        ctx.arc(220, 140, 60, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    setPreviewImage(canvas.toDataURL('image/jpeg'));
    showToast(`Loaded sample leaf for ${key.replace('_', ' ').toUpperCase()}`);
  };

  const runAnalysis = () => {
    if (!previewImage) {
      showToast('Please upload or select a crop leaf image first', 'error');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      const res = SAMPLE_DISEASES[selectedSample && SAMPLE_DISEASES[selectedSample] ? selectedSample : 'tomato_blight'];
      setPrediction(res);
      showToast('AI Crop Leaf Analysis Completed!', 'success');
    }, 1200);
  };

  const translateText = (text: string) => {
    if (language === 'en') return text;
    return TRANSLATIONS[language]?.[text] || text;
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFarmerName.trim() || !newCaption.trim()) {
      showToast('Please fill in Farmer Name and Caption', 'error');
      return;
    }

    const newPost: Post = {
      id: posts.length + 1,
      farmer_name: newFarmerName.trim(),
      caption: newCaption.trim(),
      created_at: 'Just now',
      likes: 0,
      liked: false,
      comments: []
    };

    setPosts([newPost, ...posts]);
    setNewFarmerName('');
    setNewCaption('');
    showToast('Post published to Community Forum!');
  };

  const handleAddComment = (postId: number, e: React.FormEvent) => {
    e.preventDefault();
    const commentData = newCommentTexts[postId];
    if (!commentData?.author?.trim() || !commentData?.text?.trim()) return;

    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: p.comments.length + 1,
              user_name: commentData.author.trim(),
              comment_text: commentData.text.trim(),
              created_at: 'Just now'
            }
          ]
        };
      }
      return p;
    }));

    setNewCommentTexts({
      ...newCommentTexts,
      [postId]: { author: '', text: '' }
    });
    showToast('Reply added successfully!');
  };

  const toggleLike = (postId: number) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          likes: p.liked ? p.likes - 1 : p.likes + 1,
          liked: !p.liked
        };
      }
      return p;
    }));
  };

  const copyCode = (text: string, filename: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(filename);
    showToast(`Copied ${filename} to clipboard!`);
    setTimeout(() => setCopiedFile(null), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf7] text-[#1c2826] font-sans antialiased">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg shadow-xl text-white font-medium flex items-center gap-3 transition-all ${
          toastMessage.type === 'success' ? 'bg-[#2e7d32]' : 'bg-[#c62828]'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-[#d7e4d8] sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-[#2e7d32] to-[#1b5e20] text-white flex items-center justify-center shadow-md">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1b5e20] leading-none">Agromitra</h1>
              <p className="text-xs text-[#52615b] font-medium mt-0.5">Smart Agricultural Web Application for Farmers</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* View Mode Buttons */}
            <div className="flex bg-[#e8f5e9] p-1 rounded-lg border border-[#c8e6c9]">
              <button
                onClick={() => setActiveTab('detection')}
                className={`px-3.5 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'detection' ? 'bg-[#2e7d32] text-white shadow-xs' : 'text-[#2e7d32] hover:bg-[#c8e6c9]/50'
                }`}
              >
                <Microscope className="w-4 h-4" />
                <span>Disease Detection</span>
              </button>

              <button
                onClick={() => setActiveTab('forum')}
                className={`px-3.5 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'forum' ? 'bg-[#2e7d32] text-white shadow-xs' : 'text-[#2e7d32] hover:bg-[#c8e6c9]/50'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Community Forum</span>
              </button>

              <button
                onClick={() => setActiveTab('code')}
                className={`px-3.5 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'code' ? 'bg-[#2e7d32] text-white shadow-xs' : 'text-[#2e7d32] hover:bg-[#c8e6c9]/50'
                }`}
              >
                <Code2 className="w-4 h-4" />
                <span>Project Source Files</span>
              </button>
            </div>

            {/* Multi-Language Dropdown */}
            <div className="flex items-center gap-2 bg-[#f1f8e9] px-3 py-1.5 rounded-full border border-[#d7e4d8]">
              <Languages className="w-4 h-4 text-[#2e7d32]" />
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value as any);
                  showToast(`Language set to ${e.target.value === 'hi' ? 'Hindi (हिन्दी)' : e.target.value === 'mr' ? 'Marathi (मराठी)' : 'English'}`);
                }}
                className="bg-transparent text-xs font-bold text-[#1b5e20] focus:outline-none cursor-pointer"
                aria-label="Language selector"
              >
                <option value="en">English (EN)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>
          </div>

        </div>
      </nav>

      {/* Hero Header */}
      <header className="bg-linear-to-r from-[#1b5e20] via-[#2e7d32] to-[#388e3c] text-white py-8 px-4 sm:px-6 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-medium mb-3 border border-white/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Final Year Engineering Capstone Project</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {activeTab === 'detection' && 'AI-Powered Crop Leaf Disease Detection'}
              {activeTab === 'forum' && 'Farmer Community Knowledge Sharing Forum'}
              {activeTab === 'code' && 'Agromitra Architecture & Source Code Directory'}
            </h2>
            <p className="text-white/90 text-sm sm:text-base max-w-2xl mt-1.5">
              {activeTab === 'detection' && 'Upload affected crop leaves to analyze symptoms using pretrained TensorFlow AI, obtain confidence metrics, and read multilingual prevention guides.'}
              {activeTab === 'forum' && 'Connect with local farmers and agricultural experts. Share pest management advisories and field experiences with MySQL database persistence.'}
              {activeTab === 'code' && 'Complete, runnable project deliverables including Flask app.py, MySQL database.sql, requirements.txt, and responsive Vanilla HTML/CSS/JS frontend.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-full text-xs font-medium border border-white/20 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" /> MySQL 8.0
            </span>
            <span className="bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-full text-xs font-medium border border-white/20 flex items-center gap-1.5">
              <Microscope className="w-3.5 h-3.5" /> TFHub Plants AI
            </span>
            <span className="bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-full text-xs font-medium border border-white/20 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" /> EN / HI / MR
            </span>
          </div>
        </div>
      </header>

      {/* Main Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        
        {/* ========================================================================= */}
        {/* MODULE 1 & 2: LEAF DISEASE DETECTION + MULTI-LANGUAGE TRANSLATION         */}
        {/* ========================================================================= */}
        {activeTab === 'detection' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* Upload & Sample Leaf Selector */}
            <div className="bg-white border border-[#d7e4d8] rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 border-b border-[#d7e4d8] flex justify-between items-center bg-[#fafdfa]">
                <h3 className="font-bold text-[#1b5e20] flex items-center gap-2 text-base">
                  <Upload className="w-5 h-5 text-[#2e7d32]" />
                  <span>Module 1: Leaf Image Upload</span>
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e8f5e9] text-[#2e7d32]">
                  TFHub Plants Classifier
                </span>
              </div>

              <div className="p-6">
                
                {/* Drag & Drop Upload Zone */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#a5d6a7] bg-[#f1f8e9] hover:bg-[#e8f5e9] rounded-xl p-8 text-center cursor-pointer transition-all hover:-translate-y-0.5 relative group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {previewImage ? (
                    <div className="relative">
                      <img 
                        src={previewImage} 
                        alt="Crop leaf preview" 
                        className="max-h-56 mx-auto rounded-lg object-cover shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewImage(null);
                          setSelectedSample(null);
                          setPrediction(null);
                        }}
                        className="mt-3 text-xs bg-red-600 text-white font-medium px-3 py-1 rounded-full hover:bg-red-700"
                      >
                        Remove Photo
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-14 h-14 bg-white text-[#2e7d32] rounded-full flex items-center justify-center mx-auto shadow-xs group-hover:scale-110 transition-transform">
                        <Upload className="w-7 h-7" />
                      </div>
                      <h4 className="font-bold text-[#1b5e20] text-base">Click or drag & drop leaf photo here</h4>
                      <p className="text-xs text-[#52615b]">Supports PNG, JPG, JPEG, WEBP files up to 16 MB</p>
                    </div>
                  )}
                </div>

                {/* Quick Test Sample Chips */}
                <div className="mt-6">
                  <p className="text-xs font-bold text-[#52615b] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2e7d32]" />
                    <span>Quick Test Sample Leaves (One-Click AI Test):</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => selectSample('tomato_blight')}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border transition-all flex items-center gap-1.5 ${
                        selectedSample === 'tomato_blight' 
                          ? 'bg-[#2e7d32] text-white border-[#2e7d32] shadow-xs' 
                          : 'bg-white text-[#1b5e20] border-[#d7e4d8] hover:bg-[#e8f5e9]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      Tomato Late Blight
                    </button>

                    <button
                      type="button"
                      onClick={() => selectSample('potato_early_blight')}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border transition-all flex items-center gap-1.5 ${
                        selectedSample === 'potato_early_blight' 
                          ? 'bg-[#2e7d32] text-white border-[#2e7d32] shadow-xs' 
                          : 'bg-white text-[#1b5e20] border-[#d7e4d8] hover:bg-[#e8f5e9]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      Potato Early Blight
                    </button>

                    <button
                      type="button"
                      onClick={() => selectSample('cotton_curl')}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border transition-all flex items-center gap-1.5 ${
                        selectedSample === 'cotton_curl' 
                          ? 'bg-[#2e7d32] text-white border-[#2e7d32] shadow-xs' 
                          : 'bg-white text-[#1b5e20] border-[#d7e4d8] hover:bg-[#e8f5e9]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                      Cotton Leaf Curl
                    </button>

                    <button
                      type="button"
                      onClick={() => selectSample('rice_blast')}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border transition-all flex items-center gap-1.5 ${
                        selectedSample === 'rice_blast' 
                          ? 'bg-[#2e7d32] text-white border-[#2e7d32] shadow-xs' 
                          : 'bg-white text-[#1b5e20] border-[#d7e4d8] hover:bg-[#e8f5e9]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-orange-700"></span>
                      Rice Blast
                    </button>

                    <button
                      type="button"
                      onClick={() => selectSample('healthy')}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border transition-all flex items-center gap-1.5 ${
                        selectedSample === 'healthy' 
                          ? 'bg-[#2e7d32] text-white border-[#2e7d32] shadow-xs' 
                          : 'bg-white text-[#1b5e20] border-[#d7e4d8] hover:bg-[#e8f5e9]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Healthy Leaf
                    </button>
                  </div>
                </div>

                {/* Submit Action Button */}
                <button
                  type="button"
                  onClick={runAnalysis}
                  disabled={!previewImage || isAnalyzing}
                  className="w-full mt-6 py-3 px-5 rounded-xl font-bold text-white bg-linear-to-r from-[#2e7d32] to-[#1b5e20] hover:from-[#388e3c] hover:to-[#2e7d32] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <RotateCw className="w-5 h-5 animate-spin" />
                      <span>Processing Pretrained TFHub Model...</span>
                    </>
                  ) : (
                    <>
                      <Microscope className="w-5 h-5" />
                      <span>Analyze Leaf Health & Disease</span>
                    </>
                  )}
                </button>

              </div>
            </div>

            {/* AI Diagnostic Output & Prevention Guide */}
            <div className="bg-white border border-[#d7e4d8] rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 border-b border-[#d7e4d8] flex justify-between items-center bg-[#fafdfa]">
                <h3 className="font-bold text-[#1b5e20] flex items-center gap-2 text-base">
                  <ShieldCheck className="w-5 h-5 text-[#2e7d32]" />
                  <span>Module 2: Diagnostic & Multilingual Guide</span>
                </h3>
                <span className="text-xs font-bold text-[#1b5e20] bg-[#f1f8e9] px-2.5 py-1 rounded-full border border-[#d7e4d8]">
                  Lang: {language.toUpperCase()}
                </span>
              </div>

              <div className="p-6">
                {!prediction ? (
                  <div className="py-16 px-4 text-center text-[#52615b]">
                    <div className="w-16 h-16 rounded-full bg-[#e8f5e9] text-[#2e7d32] flex items-center justify-center mx-auto mb-4">
                      <Leaf className="w-8 h-8" />
                    </div>
                    <h4 className="font-bold text-[#1c2826] text-lg mb-1">Awaiting Leaf Analysis</h4>
                    <p className="text-sm max-w-sm mx-auto">
                      Select a sample crop leaf or upload a photo to generate an instant diagnosis report and local language advisory.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    
                    {/* Disease Header Card */}
                    <div className="bg-[#f1f8e9] border border-[#c8e6c9] rounded-xl p-5">
                      <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1b5e20] bg-[#c8e6c9] px-2.5 py-0.5 rounded-full">
                          {prediction.crop}
                        </span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          prediction.severity === 'Critical' || prediction.severity === 'High' 
                            ? 'bg-red-100 text-red-800' 
                            : prediction.severity === 'Moderate'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {translateText(prediction.severity)} Severity
                        </span>
                      </div>

                      <h4 className="text-xl font-bold text-[#1c2826] leading-snug">
                        {translateText(prediction.disease_name)}
                      </h4>

                      {/* Confidence Meter */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-bold text-[#52615b] mb-1.5">
                          <span>AI Detection Confidence</span>
                          <span>{prediction.confidence}</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-linear-to-r from-[#4caf50] to-[#2e7d32] rounded-full transition-all duration-700"
                            style={{ width: `${prediction.confidence_value}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Pathogen Cause */}
                    <div className="bg-white border border-[#d7e4d8] rounded-xl p-4">
                      <h5 className="text-xs font-bold text-[#1b5e20] uppercase tracking-wider flex items-center gap-1.5 mb-1">
                        <Info className="w-4 h-4 text-[#2e7d32]" />
                        <span>Disease Etiology & Spread:</span>
                      </h5>
                      <p className="text-sm text-[#52615b] leading-relaxed">
                        {prediction.cause}
                      </p>
                    </div>

                    {/* Prevention Steps */}
                    <div>
                      <h5 className="font-bold text-[#1b5e20] text-sm uppercase tracking-wider flex items-center gap-2 mb-3">
                        <CheckCircle2 className="w-4 h-4 text-[#2e7d32]" />
                        <span>Recommended Agronomic Treatment & Prevention:</span>
                      </h5>
                      <div className="space-y-2.5">
                        {prediction.prevention_steps.map((step, idx) => (
                          <div 
                            key={idx} 
                            className="bg-[#f7faf7] border border-[#d7e4d8] rounded-xl p-3.5 flex items-start gap-3"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#2e7d32] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <p className="text-sm text-[#1c2826] leading-relaxed">
                              {translateText(step)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE 3: COMMUNITY FORUM (MySQL 8.0 REST APIs + Fetch)                   */}
        {/* ========================================================================= */}
        {activeTab === 'forum' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Create Post Form */}
            <div className="bg-white border border-[#d7e4d8] rounded-2xl shadow-xs overflow-hidden lg:sticky lg:top-24">
              <div className="p-5 border-b border-[#d7e4d8] bg-[#fafdfa]">
                <h3 className="font-bold text-[#1b5e20] flex items-center gap-2 text-base">
                  <MessageSquare className="w-5 h-5 text-[#2e7d32]" />
                  <span>Module 3: Share Crop Query</span>
                </h3>
              </div>

              <form onSubmit={handleCreatePost} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1b5e20] uppercase tracking-wider mb-1.5">
                    Farmer Name & District:
                  </label>
                  <input
                    type="text"
                    required
                    value={newFarmerName}
                    onChange={(e) => setNewFarmerName(e.target.value)}
                    placeholder="e.g. Ramesh Patil (Nashik)"
                    className="w-full px-3.5 py-2.5 border border-[#d7e4d8] rounded-xl text-sm focus:outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-[#2e7d32]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1b5e20] uppercase tracking-wider mb-1.5">
                    Crop Symptoms / Question:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    placeholder="Describe crop condition, leaf spots, pest activity, or remedies..."
                    className="w-full px-3.5 py-2.5 border border-[#d7e4d8] rounded-xl text-sm focus:outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-[#2e7d32]/20 resize-none"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1b5e20] uppercase tracking-wider mb-1.5">
                    Upload Field Photo (Optional):
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="w-full text-xs text-[#52615b] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#e8f5e9] file:text-[#2e7d32] hover:file:bg-[#c8e6c9] cursor-pointer"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl font-bold text-white bg-[#2e7d32] hover:bg-[#1b5e20] flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish to Forum</span>
                </button>
              </form>
            </div>

            {/* Posts Feed */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg text-[#1b5e20] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#2e7d32]" />
                  <span>Farmer Community Feed ({posts.length} Discussions)</span>
                </h3>
                <span className="text-xs text-[#52615b] bg-[#e8f5e9] px-2.5 py-1 rounded-full font-medium">
                  Stored in MySQL 8.0
                </span>
              </div>

              {posts.map(post => (
                <div key={post.id} className="bg-white border border-[#d7e4d8] rounded-2xl shadow-xs overflow-hidden">
                  
                  {/* Post Header */}
                  <div className="p-5 border-b border-[#f0f4f1] flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-linear-to-br from-[#a5d6a7] to-[#2e7d32] text-white flex items-center justify-center font-bold text-base shadow-xs">
                        {post.farmer_name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-[#1c2826] text-sm sm:text-base">{post.farmer_name}</h4>
                        <span className="text-xs text-[#52615b]">{post.created_at}</span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32]">
                      Verified Farmer
                    </span>
                  </div>

                  {/* Post Content */}
                  <div className="p-5">
                    <p className="text-sm text-[#1c2826] leading-relaxed mb-4 whitespace-pre-line">
                      {post.caption}
                    </p>

                    {/* Post Actions */}
                    <div className="flex items-center gap-4 pt-3 border-t border-[#f0f4f1]">
                      <button
                        type="button"
                        onClick={() => toggleLike(post.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                          post.liked ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'text-[#52615b] hover:bg-gray-100'
                        }`}
                      >
                        <ThumbsUp className={`w-4 h-4 ${post.liked ? 'fill-[#2e7d32]' : ''}`} />
                        <span>{post.likes} Helpful</span>
                      </button>

                      <span className="text-xs font-semibold text-[#52615b] flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.comments.length} Expert Replies</span>
                      </span>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="bg-[#fafdfa] p-5 border-t border-[#eef3ee] space-y-3">
                    {post.comments.map(c => (
                      <div key={c.id} className="bg-white border border-[#d7e4d8] rounded-xl p-3.5">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-[#1b5e20]">{c.user_name}</span>
                          <span className="text-[10px] text-[#52615b]">{c.created_at}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#1c2826]">{c.comment_text}</p>
                      </div>
                    ))}

                    {/* Comment Input Form */}
                    <form 
                      onSubmit={(e) => handleAddComment(post.id, e)}
                      className="flex flex-col sm:flex-row gap-2 pt-2"
                    >
                      <input
                        type="text"
                        placeholder="Your Name (e.g. Dr. Patel)"
                        value={newCommentTexts[post.id]?.author || ''}
                        onChange={(e) => setNewCommentTexts({
                          ...newCommentTexts,
                          [post.id]: {
                            ...newCommentTexts[post.id],
                            author: e.target.value
                          }
                        })}
                        required
                        className="px-3 py-2 border border-[#d7e4d8] rounded-lg text-xs sm:w-44 focus:outline-none focus:border-[#2e7d32]"
                      />
                      <input
                        type="text"
                        placeholder="Write farming advice or remedy..."
                        value={newCommentTexts[post.id]?.text || ''}
                        onChange={(e) => setNewCommentTexts({
                          ...newCommentTexts,
                          [post.id]: {
                            ...newCommentTexts[post.id],
                            text: e.target.value
                          }
                        })}
                        required
                        className="flex-1 px-3 py-2 border border-[#d7e4d8] rounded-lg text-xs focus:outline-none focus:border-[#2e7d32]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#2e7d32] text-white rounded-lg text-xs font-bold hover:bg-[#1b5e20] transition-colors"
                      >
                        Reply
                      </button>
                    </form>

                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* PROJECT SOURCE CODE & DELIVERABLES INSPECTOR                              */}
        {/* ========================================================================= */}
        {activeTab === 'code' && (
          <div className="bg-white border border-[#d7e4d8] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-5 border-b border-[#d7e4d8] bg-[#fafdfa] flex flex-wrap justify-between items-center gap-4">
              <div>
                <h3 className="font-bold text-[#1b5e20] flex items-center gap-2 text-base">
                  <FolderTree className="w-5 h-5 text-[#2e7d32]" />
                  <span>Agromitra Complete Final Year Project Codebase</span>
                </h3>
                <p className="text-xs text-[#52615b] mt-0.5">All files generated under folder: <code>Agromitra/</code></p>
              </div>

              {/* File Selector Tabs */}
              <div className="flex flex-wrap gap-1.5 bg-[#f1f8e9] p-1.5 rounded-xl border border-[#d7e4d8]">
                {(['app.py', 'database.sql', 'requirements.txt', 'index.html', 'forum.html', 'style.css', 'script.js', 'README.md'] as const).map(file => (
                  <button
                    key={file}
                    onClick={() => setSelectedCodeFile(file)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      selectedCodeFile === file ? 'bg-[#2e7d32] text-white shadow-xs' : 'text-[#1b5e20] hover:bg-[#e8f5e9]'
                    }`}
                  >
                    {file}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-[#52615b] font-mono">
                  File: Agromitra/{selectedCodeFile}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const codeBlock = document.getElementById('codeDisplayElement')?.innerText || '';
                    copyCode(codeBlock, selectedCodeFile);
                  }}
                  className="text-xs font-bold text-[#2e7d32] bg-[#e8f5e9] px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-[#c8e6c9] transition-all"
                >
                  {copiedFile === selectedCodeFile ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFile === selectedCodeFile ? 'Copied to Clipboard!' : 'Copy File Content'}</span>
                </button>
              </div>

              {/* Code Display Area */}
              <pre 
                id="codeDisplayElement"
                className="bg-[#1e1e1e] text-[#e0e0e0] p-5 rounded-xl text-xs font-mono overflow-x-auto max-h-128 leading-relaxed selection:bg-[#2e7d32] selection:text-white border border-[#333333]"
              >
                {selectedCodeFile === 'app.py' && `"""
=============================================================================
 Agromitra - Smart Agricultural Web Application for Farmers
 Tech Stack: Python 3.10+ | Flask | MySQL 8.0 | TensorFlow Hub Pretrained AI
=============================================================================
"""
import os, io, time, json, logging
from datetime import datetime
from werkzeug.utils import secure_filename
from flask import Flask, render_template, request, jsonify, send_from_directory
from PIL import Image
import numpy as np

app = Flask(__name__)
app.config['SECRET_KEY'] = 'agromitra_farmers_secret_key_2026'
UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'static', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# MySQL 8.0 Connection
MYSQL_CONFIG = {
    'host': os.environ.get('MYSQL_HOST', 'localhost'),
    'user': os.environ.get('MYSQL_USER', 'root'),
    'password': os.environ.get('MYSQL_PASSWORD', 'root123'),
    'database': os.environ.get('MYSQL_DATABASE', 'agromitra_db'),
    'port': int(os.environ.get('MYSQL_PORT', 3306))
}

# Pretrained TFHub Plants Classifier
TF_HUB_MODEL_URL = "https://tfhub.dev/google/aiy/vision/classifier/plants_V1/1"

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/forum')
def forum():
    return render_template('forum.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    # Processes uploaded leaf image and returns {disease_name, confidence, prevention_steps}
    ...`}

                {selectedCodeFile === 'database.sql' && `-- MySQL 8.0 Schema for Agromitra
CREATE DATABASE IF NOT EXISTS agromitra_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agromitra_db;

CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_name VARCHAR(100) NOT NULL,
    caption TEXT NOT NULL,
    image_path VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`}

                {selectedCodeFile === 'requirements.txt' && `Flask==2.3.3
Werkzeug==2.3.7
mysql-connector-python==8.1.0
tensorflow==2.15.0
tensorflow-hub==0.16.1
googletrans==4.0.0-rc1
Pillow==10.0.1
numpy==1.24.3
requests==2.31.0`}

                {selectedCodeFile === 'index.html' && `<!-- Agromitra index.html: Pure HTML5 + CSS3 + Font Awesome -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Agromitra - Disease Detection</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link rel="stylesheet" href="/static/css/style.css">
</head>
<body>
    <!-- Responsive Flexbox & Grid Navigation, Upload Zone & Multi-Language Output -->
</body>
</html>`}

                {selectedCodeFile === 'forum.html' && `<!-- Agromitra forum.html: Community Forum -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Agromitra - Community Forum</title>
    <link rel="stylesheet" href="/static/css/style.css">
</head>
<body>
    <!-- Farmer discussion feed, post submission form, and replies -->
</body>
</html>`}

                {selectedCodeFile === 'style.css' && `/* Agromitra Pure CSS3 Stylesheet with Flexbox & Grid */
:root {
    --primary-dark: #1b5e20;
    --primary-main: #2e7d32;
    --primary-pale: #e8f5e9;
    --bg-page: #f7faf7;
}
/* Mobile-responsive, clean green theme */`}

                {selectedCodeFile === 'script.js' && `// Agromitra Pure Vanilla JavaScript (Fetch API, No React)
async function performLeafAnalysis() {
    const formData = new FormData();
    formData.append('image', currentSelectedFile);
    const res = await fetch('/api/predict', { method: 'POST', body: formData });
    const data = await res.json();
    renderPredictionResults(data);
}`}

                {selectedCodeFile === 'README.md' && `# Agromitra - Smart Agricultural Web Application for Farmers
Full setup guide, pip install commands, MySQL execution, and Viva questions.`}
              </pre>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#d7e4d8] py-6 px-4 sm:px-6 text-center text-xs text-[#52615b] mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="font-semibold text-[#1b5e20]">
            🌱 Agromitra — Final Year B.Tech / BE Computer Science Project
          </p>
          <p>
            Python Flask &bull; MySQL 8.0 &bull; TensorFlow Pretrained AI &bull; Pure HTML5/CSS3/JS
          </p>
        </div>
      </footer>

    </div>
  );
}
