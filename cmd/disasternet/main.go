// ADD THIS ABOVE
type TypingStatus struct {
	Typing bool   `json:"typing"`
	Sender string `json:"sender"`
}

var TypingState = TypingStatus{Typing: false, Sender: ""}

// ADD THIS FUNCTION
func HandleTyping(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)

	if r.Method != "POST" {
		http.Error(w, "Only POST Method supported", http.StatusBadRequest)
		return
	}

	var t TypingStatus
	err := json.NewDecoder(r.Body).Decode(&t)
	if err != nil {
		http.Error(w, "Invalid body", http.StatusBadRequest)
		return
	}

	TypingState = t
	w.WriteHeader(http.StatusOK)
}

// ADD THIS FUNCTION
func GetTyping(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(TypingState)
}