<?php
// contact.php

// --- CONFIGURATION ---
$inquiries_dir = "contact-data/"; 
$inquiries_file_name = "inquiries.txt";

// *** ডেটা সেভ করার জন্য Absolute Path তৈরি করা হয়েছে ***
// এটি ফাইল পারমিশনের সমস্যা এড়াতে সাহায্য করবে
$base_path = dirname(__FILE__) . '/';
$inquiries_file_path = $base_path . $inquiries_dir . $inquiries_file_name;
// --- END CONFIGURATION ---

 
$error_message = "";
$success_message = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // --- 1. SANITIZE AND GET TEXT DATA ---
    $name       = trim(htmlspecialchars($_POST['name']));
    $company    = trim(htmlspecialchars(isset($_POST['company']) ? $_POST['company'] : ''));
    $budget     = trim(htmlspecialchars($_POST['budget']));
    $timeline   = trim(htmlspecialchars($_POST['timeline']));
    $email      = trim(htmlspecialchars($_POST['email']));
    $message    = trim(htmlspecialchars($_POST['message']));

    // --- 2. VALIDATE REQUIRED FIELDS ---
    if (empty($name) || empty($email) || empty($budget) || empty($timeline) || empty($message)) {
        $error_message = "Error: All fields are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_message = "Error: Invalid email address.";
    }
    
    // --- 3. SAVE DATA TO FILE ---
    if (empty($error_message)) {
        
        // 3a. Create the content for the log file
        $inquiry_details = "NEW CONTACT INQUIRY - " . date("Y-m-d H:i:s") . "\n";
        $inquiry_details .= "==================================================\n";
        $inquiry_details .= "Client Name:  $name\n";
        $inquiry_details .= "Company:      " . (empty($company) ? 'Not provided' : $company) . "\n";
        $inquiry_details .= "Email:        $email\n";
        $inquiry_details .= "Budget:       $budget\n";
        $inquiry_details .= "Timeline:     $timeline\n";
        $inquiry_details .= "Project Details:\n$message\n";
        $inquiry_details .= "\n\n==================================================\n\n";

        // 3b. CREATE DIRECTORY if it doesn't exist
        // Absolute Path ব্যবহার করে ডিরেক্টরি তৈরি করা
        if (!is_dir($base_path . $inquiries_dir)) {
            if (!mkdir($base_path . $inquiries_dir, 0777, true)) {
                $error_message = "Error: Could not create log directory. Check parent folder permissions.";
            }
        }
        
        // 3c. SAVE TO TXT FILE (LOGGING)
        if (empty($error_message)) {
            // Absolute Path ব্যবহার করে ফাইলে ডেটা সেভ করা
            if (file_put_contents($inquiries_file_path, $inquiry_details, FILE_APPEND | LOCK_EX) === false) {
                $error_message = "Error: Could not save inquiry details to log file. Check file permissions (e.g., chmod 777).";
            } 
        }
    } 
    
    if (empty($error_message)) {
        $success_message = "Success: Inquiry submitted.";
    }


    // --- FINAL RESPONSE TO JAVASCRIPT ---
    if (!empty($error_message)) {
        http_response_code(400); 
        echo $error_message; 
    } else {
        echo $success_message;
    }

} // End POST request check

?>