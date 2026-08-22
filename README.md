Agromitra - Smart Agricultural Web Application for Farmers

Agromitra is a Flask-based agricultural web application with:
- Leaf disease detection
- Multi-language translation
- Community forum with MySQL storage

## Tech Stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Python 3.10+ with Flask
- Database: MySQL 8.0
- AI/ML: TensorFlow + TensorFlow Hub pretrained model
- Translation: googletrans==4.0.0-rc1
Create virtual environment
```bash
python -m venv venv
```

### 2. Activate virtual environment

**Windows**
```bash
venv\Scripts\activate
```

**Linux / macOS**
```bash
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Create MySQL database
Open MySQL and run:
```sql
SOURCE database.sql;
```

Or manually import `database.sql` into MySQL Workbench/phpMyAdmin.

### 5. Configure database credentials
In `app.py`, update these values if needed:
```python
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "agromitra",
}
```

### 6. Run the application
```bash
python app.py
```

Then open:
```bash
http://127.0.0.1:5000
```

## API Routes

### 1. Disease detection
- `POST /api/predict`
- Form-data key: `image`

### 2. Translation
- `POST /api/translate`
- JSON body:
```json
{
  "text": "prevention steps",
  "target_lang": "hi"
}
```

### 3. Forum posts
- `POST /api/posts`
- `GET /api/posts`

### 4. Add comment
- `POST /api/posts/<id>/comment`

## Notes
- Uploaded images are stored in `static/uploads/`
- Forum data is saved in MySQL
- Translation updates without page reload using fetch()
- Disease detection uses a pretrained TF Hub model, so no training is required
