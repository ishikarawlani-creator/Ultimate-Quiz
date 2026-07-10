from http.server import BaseHTTPRequestHandler, HTTPServer
import urllib.parse
import csv
import os

print("🔄 Script initialized. Preparing database...")

csv_filename = 'student_scores.csv'

# --- PART 2: YOUR ANALYTICS LOGIC (WITH PASS/FAIL) ---
def show_class_summary():
    scores = []
    highest_score = 0
    highest_scorers = []
    passed_count = 0
    total_count = 0
    
    if not os.path.isfile(csv_filename):
        print(f"⚠️ {csv_filename} not found yet. It will be created on the first quiz submission!")
        return

    with open(csv_filename, mode='r', encoding='utf-8') as file:
        reader = csv.DictReader(file)
        for row in reader:
            try:
                name = row['studentName'].strip()
                # Extract the number from "8 / 10" string
                num_score = int(row['score'].split('/')[0].strip())
                scores.append(num_score)
                total_count += 1
                
                # Check Pass/Fail (Assuming 5 or above out of 10 is a Pass)
                if num_score >= 5:
                    passed_count += 1
                
                # Track Highest Score and Who Achieved It
                if num_score > highest_score:
                    highest_score = num_score
                    highest_scorers = [name]
                elif num_score == highest_score and highest_score > 0:
                    if name not in highest_scorers:
                        highest_scorers.append(name)
            except Exception as e:
                pass
    
    if total_count > 0:
        avg_score = sum(scores) / total_count
        scorers_str = ", ".join(highest_scorers) if highest_scorers else "None"
        
        print("\n====================================")
        print("  QUIZ CLASS PERFORMANCE SUMMARY")
        print("====================================")
        print(f" Total Submissions : {total_count}")
        print(f" Average Score     : {avg_score:.1f} / 10")
        print(f" Highest Score     : {highest_score} (Achieved by: {scorers_str})")
        print(f" Students Passed   : {passed_count} out of {total_count}")
        print("====================================\n")
    else:
        print("📊 Database is currently empty. Waiting for records...")

# --- PART 3: THE LIVE NETWORK CATCHER ---
class QuizServer(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length).decode('utf-8')
        params = urllib.parse.parse_qs(post_data)
        
        student_name = params.get('studentName', ['Unknown'])[0]
        student_score = params.get('score', ['0'])[0]
        
        file_exists = os.path.isfile(csv_filename)
        with open(csv_filename, mode='a', newline='', encoding='utf-8') as file:
            writer = csv.writer(file)
            if not file_exists:
                writer.writerow(['studentName', 'score']) 
            writer.writerow([student_name, student_score])
            
        print(f"\n📥 [NEW SUBMISSION] Written to CSV: {student_name} -> {student_score}")
        
        # Prints out the summary table with pass/fail metrics live!
        show_class_summary()

        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*') 
        self.end_headers()

    def log_message(self, format, *args):
        return

# --- PART 4: FORCE THE SERVER START ---
print("🚀 TARGETING PORT 8000...")
print("Take the quiz in your browser to see the summary update live!\n")

show_class_summary()

server = HTTPServer(('localhost', 8000), QuizServer)
server.serve_forever()