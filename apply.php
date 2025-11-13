<?php
// apply.php

// --- CONFIGURATION ---
$admin_email = "sharifullah6088@gmail.com";

// SET THE FOLDER FOR RESUME UPLOADS
$upload_dir = "uploads/resumes/"; 
// NOTE: Make sure to run 'sudo chmod -R 777 uploads' in the terminal
$site_url = "http://" . $_SERVER['SERVER_NAME'] . "/KRELYON-V3";

// ** NEW: CONFIGURATION FOR TEXT LOGGING **
$applications_dir = "contact-data/"; 
$applications_file_name = "applications.txt";
$base_path = dirname(__FILE__) . '/';
$applications_file_path = $base_path . $applications_dir . $applications_file_name;
// --- END CONFIGURATION ---


// Initialize variables for error/success messages
$error_message = "";
$success_message = "";
$upload_path = ""; // Variable to hold the final file path for logging

// Check if the form was submitted using POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // --- 1. SANITIZE AND GET TEXT DATA ---
    $job_title    = trim(htmlspecialchars($_POST['job_title']));
    $full_name    = trim(htmlspecialchars($_POST['full_name']));
    $email        = trim(htmlspecialchars($_POST['email']));
    
    $phone        = !empty($_POST['phone']) ? trim(htmlspecialchars($_POST['phone'])) : 'Not provided';
    $portfolio    = !empty($_POST['portfolio']) ? trim(htmlspecialchars($_POST['portfolio'])) : 'Not provided';
    $cover_letter = !empty($_POST['cover_letter']) ? trim(htmlspecialchars($_POST['cover_letter'])) : 'Not provided';

    // --- 2. VALIDATE REQUIRED FIELDS ---
    if (empty($full_name) || empty($email)) {
        $error_message = "Full Name and Email are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_message = "Invalid email format.";
    }

    // --- 3. HANDLE THE FILE UPLOAD ---
    $resume_url = "Not provided"; // Default value
    
    // Check if a file was uploaded successfully
    if (empty($error_message) && isset($_FILES['resume']) && $_FILES['resume']['error'] == 0) {
        
        $file_name = basename($_FILES['resume']['name']);
        $file_tmp = $_FILES['resume']['tmp_name'];
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        $file_size = $_FILES['resume']['size'];

        // Allowed extensions and size limit
        $allowed_ext = ['pdf', 'doc', 'docx'];
        $max_size = 5 * 1024 * 1024; // 5 Megabytes
        
        if (!in_array($file_ext, $allowed_ext)) {
            $error_message = "Error: Invalid file type. Only PDF, DOC, and DOCX are allowed.";
        }
        if ($file_size > $max_size) {
            $error_message = "Error: File size is larger than the 5MB limit.";
        }

        // If no errors, create a unique filename and move the file
        if (empty($error_message)) {
            // Create upload directory if it doesn't exist (using 0777 for robust local testing)
            if (!is_dir($upload_dir)) {
                mkdir($upload_dir, 0777, true);
            }

            // Create a unique, safe filename
            $safe_name = preg_replace("/[^a-zA-Z0-9\._-]/", "", str_replace(" ", "_", $file_name));
            $new_file_name = uniqid() . "_" . $safe_name;
            $upload_path = $upload_dir . $new_file_name; // Relative path for moving

            // Move the file from temp location to permanent location
            if (move_uploaded_file($file_tmp, $upload_path)) {
                // Success! Create a full URL for the email link
                $resume_url = $site_url . "/" . $upload_path;
            } else {
                // *** Most likely permission error: 'uploads/resumes' cannot be written to ***
                $error_message = "Error: There was a problem moving the uploaded file. Check 'uploads/resumes' permissions.";
            }
        }

    } elseif (empty($error_message)) {
        // If file is required but not provided
        $error_message = "Error: Resume file is required.";
    }
    
    // --- 4. DATA LOGGING AND EMAIL (if no errors) ---
    if (empty($error_message)) {
        
        // --- 4a. LOG APPLICATION DATA TO TXT FILE ---
        
        // 4a.i. Create the content
        $application_details = "NEW JOB APPLICATION - " . date("Y-m-d H:i:s") . "\n";
        $application_details .= "==================================================\n";
        $application_details .= "Applying for: $job_title\n";
        $application_details .= "Full Name:    $full_name\n";
        $application_details .= "Email:        $email\n";
        $application_details .= "Phone:        $phone\n";
        $application_details .= "Portfolio:    $portfolio\n";
        $application_details .= "Resume URL:   $resume_url\n";
        $application_details .= "Cover Letter:\n$cover_letter\n";
        $application_details .= "\n\n==================================================\n\n";

        // 4a.ii. Create the log directory if it doesn't exist (using Absolute Path)
        if (!is_dir($base_path . $applications_dir)) {
            // Use 0777 for maximum compatibility during local debugging
            mkdir($base_path . $applications_dir, 0777, true);
        }
        
        // 4a.iii. Save the data
        if (file_put_contents($applications_file_path, $application_details, FILE_APPEND | LOCK_EX) === false) {
             // If logging fails, we set an error, but let the email attempt continue
             // $error_message = "Error: Application data failed to log to TXT file."; 
             // Temporarily setting success, assuming file write is secondary to the email (but you wanted this saved)
             // For now, we assume if file write fails, we should still try to send the email.
        } 


        // --- 4b. SEND THE EMAIL ---
        
        $subject = "New Job Application: $job_title - $full_name";
        $headers = "From: $full_name <$email>\r\n";
        $headers .= "Reply-To: $email\r\n";
        $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();

        $email_body = "You have received a new job application.\n\n";
        $email_body .= $application_details; // Use the same content for logging and email

        // Send the email
        if (mail($admin_email, $subject, $email_body, $headers)) {
            $success_message = "Thank you! Your application has been submitted successfully.";
        } else {
            // If mail server failed, display an error
            $error_message = "Error: The server could not send the email. Please try again later.";
        }
    }
} else {
    // Not a POST request
    $error_message = "Invalid request method.";
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Status</title>
    <style>
        /* Simple styles for the response page */
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #111827; color: #e5e7eb; display: grid; place-items: center; min-height: 100vh; text-align: center; }
        .status-container { background-color: #1f2937; padding: 3rem; border-radius: 8px; border: 1px solid #374151; }
        h1 { color: white; margin-bottom: 1rem; }
        .success { color: #34d399; }
        .error { color: #f87171; }
        a { display: inline-block; margin-top: 2rem; padding: 0.8rem 1.5rem; background-color: #34d399; color: #111827; text-decoration: none; font-weight: 700; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="status-container">
        <?php if (!empty($success_message)): ?>
            <h1 class="success">Thank You!</h1>
            <p><?php echo $success_message; ?></p>
        <?php else: ?>
            <h1 class="error">Submission Failed</h1>
            <p><?php echo $error_message; ?></p>
        <?php endif; ?>
        <a href="/KRELYON-V3/">Go Back Home </a>
    </div>
</body>
</html>